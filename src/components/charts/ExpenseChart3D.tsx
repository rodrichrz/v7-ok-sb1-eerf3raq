import React, { useRef, useEffect } from 'react';
import { CHART_COLORS } from '../../utils/chartColors';
import { formatCurrency } from '../../utils/financial';

interface ExpenseData {
  label: string;
  value: number;
  color: string;
}

interface ExpenseChart3DProps {
  data: ExpenseData[];
  height?: number;
  showValues?: boolean;
}

export const ExpenseChart3D: React.FC<ExpenseChart3DProps> = ({
  data,
  height = 400,
  showValues = true
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = svgRef.current;
    const width = svg.clientWidth;
    const margin = { top: 20, right: 30, bottom: 60, left: 80 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Limpiar SVG
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    // Crear definiciones
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

    // Gradiente para barras 3D
    data.forEach((item, index) => {
      const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
      gradient.setAttribute('id', `bar-gradient-${index}`);
      gradient.setAttribute('x1', '0%');
      gradient.setAttribute('y1', '0%');
      gradient.setAttribute('x2', '100%');
      gradient.setAttribute('y2', '100%');

      const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop1.setAttribute('offset', '0%');
      stop1.setAttribute('stop-color', item.color);
      stop1.setAttribute('stop-opacity', '0.9');

      const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop2.setAttribute('offset', '50%');
      stop2.setAttribute('stop-color', item.color);
      stop2.setAttribute('stop-opacity', '0.7');

      const stop3 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop3.setAttribute('offset', '100%');
      stop3.setAttribute('stop-color', item.color);
      stop3.setAttribute('stop-opacity', '0.9');

      gradient.appendChild(stop1);
      gradient.appendChild(stop2);
      gradient.appendChild(stop3);
      defs.appendChild(gradient);
    });

    // Filtro de sombra
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'bar-shadow');
    
    const dropShadow = document.createElementNS('http://www.w3.org/2000/svg', 'feDropShadow');
    dropShadow.setAttribute('dx', '3');
    dropShadow.setAttribute('dy', '3');
    dropShadow.setAttribute('stdDeviation', '2');
    dropShadow.setAttribute('flood-opacity', '0.3');
    
    filter.appendChild(dropShadow);
    defs.appendChild(filter);

    svg.appendChild(defs);

    // Calcular escalas
    const maxValue = Math.max(...data.map(d => d.value));
    const barWidth = chartWidth / data.length * 0.7;
    const barSpacing = chartWidth / data.length;

    if (maxValue === 0) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', (width / 2).toString());
      text.setAttribute('y', (height / 2).toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('class', 'text-slate-400 text-sm');
      text.textContent = 'No hay datos de gastos disponibles';
      svg.appendChild(text);
      return;
    }

    // Crear grupo principal
    const chartGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    chartGroup.setAttribute('transform', `translate(${margin.left}, ${margin.top})`);

    // Líneas de grilla
    const gridLines = [0.2, 0.4, 0.6, 0.8, 1.0];
    gridLines.forEach(ratio => {
      const y = chartHeight - (ratio * chartHeight);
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

      // Etiquetas de valor
      const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      valueText.setAttribute('x', '-10');
      valueText.setAttribute('y', y.toString());
      valueText.setAttribute('text-anchor', 'end');
      valueText.setAttribute('dominant-baseline', 'middle');
      valueText.setAttribute('class', 'text-xs fill-slate-500');
      valueText.textContent = formatCurrency(maxValue * ratio);
      chartGroup.appendChild(valueText);
    });

    // Eje Y
    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', '0');
    yAxis.setAttribute('y1', '0');
    yAxis.setAttribute('x2', '0');
    yAxis.setAttribute('y2', chartHeight.toString());
    yAxis.setAttribute('stroke', CHART_COLORS.DARK_GRAY);
    yAxis.setAttribute('stroke-width', '2');
    chartGroup.appendChild(yAxis);

    // Eje X
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', '0');
    xAxis.setAttribute('y1', chartHeight.toString());
    xAxis.setAttribute('x2', chartWidth.toString());
    xAxis.setAttribute('y2', chartHeight.toString());
    xAxis.setAttribute('stroke', CHART_COLORS.DARK_GRAY);
    xAxis.setAttribute('stroke-width', '2');
    chartGroup.appendChild(xAxis);

    // Crear barras
    data.forEach((item, index) => {
      const barHeight = (item.value / maxValue) * chartHeight;
      const x = index * barSpacing + (barSpacing - barWidth) / 2;
      const y = chartHeight - barHeight;

      // Crear grupo para cada barra (para animación)
      const barGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      barGroup.setAttribute('class', 'transition-transform duration-300 hover:scale-105 cursor-pointer');

      // Barra principal
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x.toString());
      rect.setAttribute('y', y.toString());
      rect.setAttribute('width', barWidth.toString());
      rect.setAttribute('height', barHeight.toString());
      rect.setAttribute('fill', `url(#bar-gradient-${index})`);
      rect.setAttribute('stroke', CHART_COLORS.WHITE);
      rect.setAttribute('stroke-width', '1');
      rect.setAttribute('filter', 'url(#bar-shadow)');
      rect.setAttribute('rx', '4');

      // Efecto 3D - cara superior
      const topFace = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      const topPoints = [
        `${x},${y}`,
        `${x + barWidth},${y}`,
        `${x + barWidth + 8},${y - 8}`,
        `${x + 8},${y - 8}`
      ].join(' ');
      topFace.setAttribute('points', topPoints);
      topFace.setAttribute('fill', item.color);
      topFace.setAttribute('opacity', '0.8');

      // Efecto 3D - cara derecha
      const rightFace = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      const rightPoints = [
        `${x + barWidth},${y}`,
        `${x + barWidth},${chartHeight}`,
        `${x + barWidth + 8},${chartHeight - 8}`,
        `${x + barWidth + 8},${y - 8}`
      ].join(' ');
      rightFace.setAttribute('points', rightPoints);
      rightFace.setAttribute('fill', item.color);
      rightFace.setAttribute('opacity', '0.6');

      // Tooltip
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${item.label}: ${formatCurrency(item.value)}`;

      barGroup.appendChild(rect);
      barGroup.appendChild(topFace);
      barGroup.appendChild(rightFace);
      barGroup.appendChild(title);
      chartGroup.appendChild(barGroup);

      // Etiqueta del eje X
      const labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      labelText.setAttribute('x', (x + barWidth / 2).toString());
      labelText.setAttribute('y', (chartHeight + 20).toString());
      labelText.setAttribute('text-anchor', 'middle');
      labelText.setAttribute('class', 'text-xs fill-slate-700');
      labelText.textContent = item.label;
      chartGroup.appendChild(labelText);

      // Valor sobre la barra
      if (showValues) {
        const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        valueText.setAttribute('x', (x + barWidth / 2).toString());
        valueText.setAttribute('y', (y - 10).toString());
        valueText.setAttribute('text-anchor', 'middle');
        valueText.setAttribute('class', 'text-xs font-medium fill-slate-800');
        valueText.textContent = formatCurrency(item.value);
        chartGroup.appendChild(valueText);
      }
    });

    // Título del eje Y
    const yLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    yLabel.setAttribute('x', '0');
    yLabel.setAttribute('y', '0');
    yLabel.setAttribute('transform', `translate(-50, ${chartHeight / 2}) rotate(-90)`);
    yLabel.setAttribute('text-anchor', 'middle');
    yLabel.setAttribute('class', 'text-sm font-medium fill-slate-700');
    yLabel.textContent = 'Monto (MXN)';
    chartGroup.appendChild(yLabel);

    svg.appendChild(chartGroup);

  }, [data, height, showValues]);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <p>No hay datos de gastos disponibles</p>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="w-full">
      <svg
        ref={svgRef}
        width="100%"
        height={height}
        className="overflow-visible"
      />
      
      {/* Resumen */}
      <div className="mt-4 flex justify-between items-center text-sm">
        <span className="text-slate-600">Total de Gastos:</span>
        <span className="font-bold text-slate-900 text-lg">
          {formatCurrency(total)}
        </span>
      </div>

      {/* Leyenda compacta */}
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-1">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-slate-600 truncate">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};