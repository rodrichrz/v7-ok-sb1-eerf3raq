import React, { useRef, useEffect } from 'react';
import { CHART_COLORS } from '../../utils/chartColors';

interface EventData {
  month: string;
  count: number;
}

interface MonthlyEventsChartProps {
  data: EventData[];
  height?: number;
  showTrend?: boolean;
}

export const MonthlyEventsChart: React.FC<MonthlyEventsChartProps> = ({
  data,
  height = 400,
  showTrend = true
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = svgRef.current;
    const width = svg.clientWidth;
    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Limpiar SVG
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    // Crear definiciones
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

    // Gradiente para área bajo la curva
    const areaGradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    areaGradient.setAttribute('id', 'area-gradient');
    areaGradient.setAttribute('x1', '0%');
    areaGradient.setAttribute('y1', '0%');
    areaGradient.setAttribute('x2', '0%');
    areaGradient.setAttribute('y2', '100%');

    const areaStop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    areaStop1.setAttribute('offset', '0%');
    areaStop1.setAttribute('stop-color', CHART_COLORS.WARNING);
    areaStop1.setAttribute('stop-opacity', '0.4');

    const areaStop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    areaStop2.setAttribute('offset', '100%');
    areaStop2.setAttribute('stop-color', CHART_COLORS.WARNING);
    areaStop2.setAttribute('stop-opacity', '0.1');

    areaGradient.appendChild(areaStop1);
    areaGradient.appendChild(areaStop2);
    defs.appendChild(areaGradient);

    // Filtro para glow
    const glowFilter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    glowFilter.setAttribute('id', 'glow');

    const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    feGaussianBlur.setAttribute('stdDeviation', '3');
    feGaussianBlur.setAttribute('result', 'coloredBlur');

    const feMerge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
    const feMergeNode1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
    feMergeNode1.setAttribute('in', 'coloredBlur');
    const feMergeNode2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
    feMergeNode2.setAttribute('in', 'SourceGraphic');

    feMerge.appendChild(feMergeNode1);
    feMerge.appendChild(feMergeNode2);
    glowFilter.appendChild(feGaussianBlur);
    glowFilter.appendChild(feMerge);
    defs.appendChild(glowFilter);

    svg.appendChild(defs);

    const maxCount = Math.max(...data.map(d => d.count));
    const stepX = chartWidth / (data.length - 1);

    if (maxCount === 0) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', (width / 2).toString());
      text.setAttribute('y', (height / 2).toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('class', 'text-slate-400 text-sm');
      text.textContent = 'No hay datos de eventos disponibles';
      svg.appendChild(text);
      return;
    }

    // Crear grupo principal
    const chartGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    chartGroup.setAttribute('transform', `translate(${margin.left}, ${margin.top})`);

    // Líneas de grilla horizontales
    for (let i = 0; i <= 5; i++) {
      const y = chartHeight - (i / 5) * chartHeight;
      const value = (i / 5) * maxCount;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', '0');
      line.setAttribute('y1', y.toString());
      line.setAttribute('x2', chartWidth.toString());
      line.setAttribute('y2', y.toString());
      line.setAttribute('stroke', CHART_COLORS.SOFT_GRAY);
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '2,2');
      line.setAttribute('opacity', '0.5');
      chartGroup.appendChild(line);

      // Etiquetas del eje Y
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', '-10');
      label.setAttribute('y', y.toString());
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('dominant-baseline', 'middle');
      label.setAttribute('class', 'text-xs fill-slate-500');
      label.textContent = Math.round(value).toString();
      chartGroup.appendChild(label);
    }

    // Ejes
    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', '0');
    yAxis.setAttribute('y1', '0');
    yAxis.setAttribute('x2', '0');
    yAxis.setAttribute('y2', chartHeight.toString());
    yAxis.setAttribute('stroke', CHART_COLORS.DARK_GRAY);
    yAxis.setAttribute('stroke-width', '2');
    chartGroup.appendChild(yAxis);

    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', '0');
    xAxis.setAttribute('y1', chartHeight.toString());
    xAxis.setAttribute('x2', chartWidth.toString());
    xAxis.setAttribute('y2', chartHeight.toString());
    xAxis.setAttribute('stroke', CHART_COLORS.DARK_GRAY);
    xAxis.setAttribute('stroke-width', '2');
    chartGroup.appendChild(xAxis);

    // Crear puntos y preparar datos para la línea
    const points: Array<{x: number, y: number}> = [];
    
    data.forEach((item, index) => {
      const x = index * stepX;
      const y = chartHeight - (item.count / maxCount) * chartHeight;
      points.push({ x, y });

      // Etiquetas del eje X
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', x.toString());
      label.setAttribute('y', (chartHeight + 20).toString());
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('class', 'text-xs fill-slate-700');
      label.textContent = item.month;
      chartGroup.appendChild(label);
    });

    // Área bajo la curva
    if (points.length > 1) {
      const areaPath = `M 0 ${chartHeight} L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} L ${chartWidth} ${chartHeight} Z`;
      
      const area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      area.setAttribute('d', areaPath);
      area.setAttribute('fill', 'url(#area-gradient)');
      chartGroup.appendChild(area);
    }

    // Línea principal
    if (points.length > 1) {
      const linePath = points.map((point, index) => 
        `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
      ).join(' ');

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', linePath);
      line.setAttribute('stroke', CHART_COLORS.WARNING);
      line.setAttribute('stroke-width', '3');
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('stroke-linejoin', 'round');
      line.setAttribute('filter', 'url(#glow)');
      chartGroup.appendChild(line);
    }

    // Puntos de datos
    data.forEach((item, index) => {
      const x = index * stepX;
      const y = chartHeight - (item.count / maxCount) * chartHeight;

      // Círculo exterior (glow)
      const outerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      outerCircle.setAttribute('cx', x.toString());
      outerCircle.setAttribute('cy', y.toString());
      outerCircle.setAttribute('r', '8');
      outerCircle.setAttribute('fill', CHART_COLORS.WARNING);
      outerCircle.setAttribute('opacity', '0.3');
      chartGroup.appendChild(outerCircle);

      // Círculo principal
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x.toString());
      circle.setAttribute('cy', y.toString());
      circle.setAttribute('r', '5');
      circle.setAttribute('fill', CHART_COLORS.WARNING);
      circle.setAttribute('stroke', CHART_COLORS.WHITE);
      circle.setAttribute('stroke-width', '2');
      circle.setAttribute('class', 'transition-transform duration-200 hover:scale-125 cursor-pointer');
      
      // Tooltip
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${item.month}: ${item.count} eventos`;
      circle.appendChild(title);
      
      chartGroup.appendChild(circle);

      // Valor sobre el punto (solo si no está muy cerca del borde superior)
      if (y > 20) {
        const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        valueText.setAttribute('x', x.toString());
        valueText.setAttribute('y', (y - 10).toString());
        valueText.setAttribute('text-anchor', 'middle');
        valueText.setAttribute('class', 'text-xs font-medium fill-slate-800');
        valueText.textContent = item.count.toString();
        chartGroup.appendChild(valueText);
      }
    });

    // Línea de tendencia (regresión lineal simple)
    if (showTrend && data.length > 2) {
      const n = data.length;
      const sumX = data.reduce((sum, _, i) => sum + i, 0);
      const sumY = data.reduce((sum, item) => sum + item.count, 0);
      const sumXY = data.reduce((sum, item, i) => sum + i * item.count, 0);
      const sumXX = data.reduce((sum, _, i) => sum + i * i, 0);

      const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;

      const trendStartY = chartHeight - (intercept / maxCount) * chartHeight;
      const trendEndY = chartHeight - ((slope * (n - 1) + intercept) / maxCount) * chartHeight;

      const trendLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      trendLine.setAttribute('x1', '0');
      trendLine.setAttribute('y1', trendStartY.toString());
      trendLine.setAttribute('x2', chartWidth.toString());
      trendLine.setAttribute('y2', trendEndY.toString());
      trendLine.setAttribute('stroke', CHART_COLORS.DANGER);
      trendLine.setAttribute('stroke-width', '2');
      trendLine.setAttribute('stroke-dasharray', '5,5');
      trendLine.setAttribute('opacity', '0.7');
      chartGroup.appendChild(trendLine);
    }

    // Título del eje Y
    const yLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    yLabel.setAttribute('x', '0');
    yLabel.setAttribute('y', '0');
    yLabel.setAttribute('transform', `translate(-35, ${chartHeight / 2}) rotate(-90)`);
    yLabel.setAttribute('text-anchor', 'middle');
    yLabel.setAttribute('class', 'text-sm font-medium fill-slate-700');
    yLabel.textContent = 'Eventos';
    chartGroup.appendChild(yLabel);

    svg.appendChild(chartGroup);

  }, [data, height, showTrend]);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <p>No hay datos de eventos disponibles</p>
      </div>
    );
  }

  const totalEvents = data.reduce((sum, item) => sum + item.count, 0);
  const averageEvents = totalEvents / data.length;
  const maxMonth = data.reduce((max, item) => item.count > max.count ? item : max);

  return (
    <div className="w-full">
      <svg
        ref={svgRef}
        width="100%"
        height={height}
        className="overflow-visible"
      />
      
      {/* Estadísticas */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div className="text-center">
          <p className="text-slate-600">Total Eventos</p>
          <p className="font-bold text-lg text-slate-900">{totalEvents}</p>
        </div>
        <div className="text-center">
          <p className="text-slate-600">Promedio Mensual</p>
          <p className="font-bold text-lg text-blue-600">{averageEvents.toFixed(1)}</p>
        </div>
        <div className="text-center">
          <p className="text-slate-600">Mes Pico</p>
          <p className="font-bold text-lg text-orange-600">
            {maxMonth.month} ({maxMonth.count})
          </p>
        </div>
      </div>
    </div>
  );
};