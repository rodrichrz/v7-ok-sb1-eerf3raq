import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface UserRequestBody {
  email: string;
  username: string;
  role: 'Administrador' | 'Ejecutivo' | 'Visualizador';
  password?: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
}

serve(async (req) => {
  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Crear cliente admin de Supabase
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Verificar autenticación y permisos
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'No authorization header' }),
        { 
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { 
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Verificar que el usuario sea administrador
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!userData || userData.role !== 'Administrador') {
      return new Response(
        JSON.stringify({ error: 'Insufficient permissions. Admin role required.' }),
        { 
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Procesar según método HTTP
    switch (req.method) {
      case 'POST':
        return await createUser(req, supabaseAdmin, user.email);
      case 'PUT':
        return await updateUser(req, supabaseAdmin, user.email);
      case 'DELETE':
        return await deleteUser(req, supabaseAdmin, user.email);
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { 
            status: 405,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
    }
  } catch (error) {
    console.error('Error in manage-user function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});

async function createUser(req: Request, supabaseAdmin: any, adminEmail: string) {
  try {
    const body: UserRequestBody = await req.json();
    
    // Validar datos requeridos
    if (!body.email || !body.username || !body.role) {
      return new Response(
        JSON.stringify({ error: 'Email, username and role are required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Generar contraseña temporal si no se proporciona
    const password = body.password || generateTemporaryPassword();

    // Crear usuario en auth
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: body.email,
      password: password,
      email_confirm: true,
      user_metadata: {
        username: body.username,
        role: body.role
      }
    });

    if (authError) {
      return new Response(
        JSON.stringify({ error: `Failed to create auth user: ${authError.message}` }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Crear registro en tabla users
    const { error: dbError } = await supabaseAdmin
      .from('users')
      .insert({
        id: authUser.user.id,
        username: body.username,
        email: body.email,
        role: body.role,
        status: 'Activo',
        force_password_change: !body.password // Forzar cambio si se generó automáticamente
      });

    if (dbError) {
      // Si falla la inserción en DB, limpiar el usuario de auth
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
      
      return new Response(
        JSON.stringify({ error: `Failed to create user record: ${dbError.message}` }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Log de actividad
    await supabaseAdmin
      .from('activity_log')
      .insert({
        user_email: adminEmail,
        action_type: 'CREATE',
        affected_table: 'users',
        record_id: parseInt(authUser.user.id.replace(/\D/g, '') || '0'),
        details: {
          created_user_email: body.email,
          created_user_role: body.role,
          temporary_password: !body.password
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        user: {
          id: authUser.user.id,
          email: body.email,
          username: body.username,
          role: body.role,
          temporary_password: !body.password ? password : undefined
        }
      }),
      { 
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error creating user:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process create user request' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
}

async function updateUser(req: Request, supabaseAdmin: any, adminEmail: string) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get('id');
    
    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'User ID is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const updates: Partial<UserRequestBody> = await req.json();
    
    // Actualizar metadatos de auth si es necesario
    if (updates.username || updates.role) {
      const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
        userId,
        {
          user_metadata: {
            username: updates.username,
            role: updates.role
          }
        }
      );

      if (authError) {
        return new Response(
          JSON.stringify({ error: `Failed to update auth user: ${authError.message}` }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }
    }

    // Actualizar registro en tabla users
    const { data, error: dbError } = await supabaseAdmin
      .from('users')
      .update({
        ...(updates.username && { username: updates.username }),
        ...(updates.role && { role: updates.role }),
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (dbError) {
      return new Response(
        JSON.stringify({ error: `Failed to update user record: ${dbError.message}` }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Log de actividad
    await supabaseAdmin
      .from('activity_log')
      .insert({
        user_email: adminEmail,
        action_type: 'UPDATE',
        affected_table: 'users',
        record_id: parseInt(userId.replace(/\D/g, '') || '0'),
        details: {
          updated_fields: updates,
          target_user_email: data.email
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        user: data
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error updating user:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process update user request' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
}

async function deleteUser(req: Request, supabaseAdmin: any, adminEmail: string) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get('id');
    
    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'User ID is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Obtener datos del usuario antes de eliminar
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('email, username, role')
      .eq('id', userId)
      .single();

    // Eliminar usuario de auth
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    
    if (authError) {
      return new Response(
        JSON.stringify({ error: `Failed to delete auth user: ${authError.message}` }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // El registro en users se eliminará automáticamente por CASCADE
    // Log de actividad
    await supabaseAdmin
      .from('activity_log')
      .insert({
        user_email: adminEmail,
        action_type: 'DELETE',
        affected_table: 'users',
        record_id: parseInt(userId.replace(/\D/g, '') || '0'),
        details: {
          deleted_user_email: userData?.email,
          deleted_user_role: userData?.role
        }
      });

    return new Response(
      JSON.stringify({ success: true }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error deleting user:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process delete user request' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
}

function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let password = '';
  
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return password;
}