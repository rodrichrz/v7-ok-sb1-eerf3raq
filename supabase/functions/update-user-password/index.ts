import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface PasswordUpdateRequest {
  userId: string;
  newPassword: string;
  forceChange?: boolean;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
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

    // Procesar solicitud de actualización de contraseña
    const body: PasswordUpdateRequest = await req.json();
    
    // Validar datos requeridos
    if (!body.userId || !body.newPassword) {
      return new Response(
        JSON.stringify({ error: 'userId and newPassword are required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Validar fortaleza de la contraseña
    if (body.newPassword.length < 8) {
      return new Response(
        JSON.stringify({ error: 'Password must be at least 8 characters long' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Obtener información del usuario objetivo
    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('email, username')
      .eq('id', body.userId)
      .single();

    if (!targetUser) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { 
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Actualizar contraseña en auth
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      body.userId,
      {
        password: body.newPassword
      }
    );

    if (updateError) {
      console.error('Error updating password:', updateError);
      return new Response(
        JSON.stringify({ error: `Failed to update password: ${updateError.message}` }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Actualizar metadatos en tabla users
    const { error: dbError } = await supabaseAdmin
      .from('users')
      .update({
        password_changed_at: new Date().toISOString(),
        password_changed_by: user.id,
        force_password_change: body.forceChange || false,
        updated_at: new Date().toISOString()
      })
      .eq('id', body.userId);

    if (dbError) {
      console.error('Error updating user record:', dbError);
      // No fallar la operación por este error, solo advertir
    }

    // Log de actividad
    await supabaseAdmin
      .from('activity_log')
      .insert({
        user_email: user.email || 'unknown',
        action_type: 'UPDATE',
        affected_table: 'users',
        record_id: parseInt(body.userId.replace(/\D/g, '') || '0'),
        details: {
          action: 'password_change',
          target_user_email: targetUser.email,
          force_change_required: body.forceChange || false,
          changed_by_admin: true
        }
      });

    // Si se requiere forzar cambio, cerrar todas las sesiones del usuario
    if (body.forceChange) {
      try {
        await supabaseAdmin.auth.admin.signOut(body.userId, 'global');
      } catch (signOutError) {
        console.warn('Could not sign out user sessions:', signOutError);
        // No fallar por esto
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Password updated successfully',
        forceChangeRequired: body.forceChange || false
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in update-user-password function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});