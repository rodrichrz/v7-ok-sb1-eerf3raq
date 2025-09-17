import React, { useRef, useEffect } from 'react';
import { CHART_COLORS } from '../../utils/chartColors';
import { formatCurrency } from '../../utils/financial';

interface IncomeData {
  label: string;
  value: number;
  color: string;
}

interface IncomeChart3DProps {
  data: IncomeData[];
  height?: number;
  showLabels?: boolean;
}

export const IncomeChart3D: React.FC<IncomeChart3DProps> = ({
  data,
  height = 400,
  showLabels = true
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = svgRef.current;
    const width = svg.clientWidth;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 3;

    // Limpiar SVG
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    // Crear definiciones para gradientes y filtros
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

    // Gradientes para efecto 3D
    data.forEach((item, index) => {
      const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'radialGradient');
      gradient.setAttribute('id', `gradient-${index}`);
      gradient.setAttribute('cx', '30%');
      gradient.setAttribute('cy', '30%');

      const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop1.setAttribute('offset', '0%');
      stop1.setAttribute('stop-color', item.color);
      stop1.setAttribute('stop-opacity', '0.9');

      const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop2.setAttribute('offset', '100%');
      stop2.setAttribute('stop-color', item.color);
      stop2.setAttribute('stop-opacity', '0.6');

      gradient.appendChild(stop1);
      gradient.appendChild(stop2);
      defs.appendChild(gradient);
    });

    // Filtro de sombra
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'shadow');
    filter.setAttribute('x', '-20%');
    filter.setAttribute('y', '-20%');
    filter.setAttribute('width', '140%');
    filter.setAttribute('height', '140%');

    const gaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    gaussianBlur.setAttribute('in', 'SourceAlpha');
    gaussianBlur.setAttribute('stdDeviation', '3');

    const offset = document.createElementNS('http://www.w3.org/2000/svg', 'feOffset');
    offset.setAttribute('dx', '2');
    offset.setAttribute('dy', '2');

    const merge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
    const mergeNode1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
    const mergeNode2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
    mergeNode2.setAttribute('in', 'SourceGraphic');

    merge.appendChild(mergeNode1);
    merge.appendChild(mergeNode2);
    filter.appendChild(gaussianBlur);
    filter.appendChild(offset);
    filter.appendChild(merge);
    defs.appendChild(filter);

    svg.appendChild(defs);

    // Calcular total para porcentajes
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    if (total === 0) {
      // Mostrar mensaje de no datos
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', centerX.toString());
      text.setAttribute('y', centerY.toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('class', 'text-slate-400 text-sm');
      text.textContent = 'No hay datos disponibles';
      svg.appendChild(text);
      return;
    }

    // Crear segmentos del donut
    let currentAngle = 0;

    data.forEach((item, index) => {
      const percentage = (item.value / total) * 100;
      const angle = (item.value / total) * 360;
      
      if (angle < 1) return; // Omitir segmentos muy pequeños

      const startAngle = (currentAngle * Math.PI) / 180;
      const endAngle = ((currentAngle + angle) * Math.PI) / 180;

      const x1 = centerX + (radius * 0.6) * Math.cos(startAngle);
      const y1 = centerY + (radius * 0.6) * Math.sin(startAngle);
      const x2 = centerX + radius * Math.cos(startAngle);
      const y2 = centerY + radius * Math.sin(startAngle);
      const x3 = centerX + radius * Math.cos(endAngle);
      const y3 = centerY + radius * Math.sin(endAngle);
      const x4 = centerX + (radius * 0.6) * Math.cos(endAngle);
      const y4 = centerY + (radius * 0.6) * Math.sin(endAngle);

      const largeArcFlag = angle > 180 ? 1 : 0;

      // Crear path para el segmento
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const pathData = [
        `M ${x1} ${y1}`,
        `L ${x2} ${y2}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x3} ${y3}`,
        `L ${x4} ${y4}`,
        `A ${radius * 0.6} ${radius * 0.6} 0 ${largeArcFlag} 0 ${x1} ${y1}`,
        'Z'
      ].join(' ');

      path.setAttribute('d', pathData);
      path.setAttribute('fill', `url(#gradient-${index})`);
      path.setAttribute('stroke', CHART_COLORS.WHITE);
      path.setAttribute('stroke-width', '2');
      path.setAttribute('filter', 'url(#shadow)');
      path.setAttribute('class', 'transition-transform duration-200 hover:scale-105 cursor-pointer');

      // Tooltip
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${item.label}: ${formatCurrency(item.value)} (${percentage.toFixed(1)}%)`;
      path.appendChild(title);

      svg.appendChild(path);

      // Etiquetas
      if (showLabels && percentage > 5) { // Solo mostrar etiquetas para segmentos > 5%
        const labelAngle = currentAngle + (angle / 2);
        const labelRadius = radius * 1.2;
        const labelX = centerX + labelRadius * Math.cos((labelAngle * Math.PI) / 180);
        const labelY = centerY + labelRadius * Math.sin((labelAngle * Math.PI) / 180);

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', labelX.toString());
        text.setAttribute('y', labelY.toString());
        text.setAttribute('text-anchor', labelX > centerX ? 'start' : 'end');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('class', 'text-xs font-medium fill-slate-700');
        text.textContent = `${percentage.toFixed(1)}%`;

        svg.appendChild(text);

        // Línea conectora
        const lineX = centerX + (radius * 1.05) * Math.cos((labelAngle * Math.PI) / 180);
        const lineY = centerY + (radius * 1.05) * Math.sin((labelAngle * Math.PI) / 180);

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', lineX.toString());
        line.setAttribute('y1', lineY.toString());
        line.setAttribute('x2', labelX.toString());
        line.setAttribute('y2', labelY.toString());
        line.setAttribute('stroke', CHART_COLORS.SOFT_GRAY);
        line.setAttribute('stroke-width', '1');
        line.setAttribute('stroke-dasharray', '2,2');

        svg.appendChild(line);
      }

      currentAngle += angle;
    });

    // Texto central con total
    const centralGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    const totalText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    totalText.setAttribute('x', centerX.toString());
    totalText.setAttribute('y', (centerY - 10).toString());
    totalText.setAttribute('text-anchor', 'middle');
    totalText.setAttribute('class', 'text-lg font-bold fill-slate-900');
    totalText.textContent = formatCurrency(total);

    const labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    labelText.setAttribute('x', centerX.toString());
    labelText.setAttribute('y', (centerY + 10).toString());
    labelText.setAttribute('text-anchor', 'middle');
    labelText.setAttribute('class', 'text-sm fill-slate-600');
    labelText.textContent = 'Total Ingresos';

    centralGroup.appendChild(totalText);
    centralGroup.appendChild(labelText);
    svg.appendChild(centralGroup);

  }, [data, height, showLabels]);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <p>No hay datos de ingresos disponibles</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <svg
        ref={svgRef}
        width="100%"
        height={height}
        className="overflow-visible"
      />
      
      {/* Leyenda */}
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-slate-700">{item.label}</span>
            </div>
            <span className="font-medium text-slate-900">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};