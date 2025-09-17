import React, { useRef, useEffect } from 'react';
import { CHART_COLORS } from '../../utils/chartColors';
import { formatCurrency } from '../../utils/financial';

interface ProfitData {
  month: string;
  profit: number;
  income: number;
  expenses: number;
}

interface ProfitChart3DProps {
  data: ProfitData[];
  height?: number;
  showTrendLine?: boolean;
}

export const ProfitChart3D: React.FC<ProfitChart3DProps> = ({
  data,
  height = 400,
  showTrendLine = true
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = svgRef.current;
    const width = svg.clientWidth;
    const margin = { top: 20, right: 30, bottom: 40, left: 70 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Limpiar SVG
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    // Crear definiciones
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');

    // Gradientes para las barras
    const profitGradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    profitGradient.setAttribute('id', 'profit-gradient');
    profitGradient.setAttribute('x1', '0%');
    profitGradient.setAttribute('y1', '0%');
    profitGradient.setAttribute('x2', '0%');
    profitGradient.setAttribute('y2', '100%');

    const profitStop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    profitStop1.setAttribute('offset', '0%');
    profitStop1.setAttribute('stop-color', CHART_COLORS.SUCCESS);
    profitStop1.setAttribute('stop-opacity', '0.9');

    const profitStop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    profitStop2.setAttribute('offset', '100%');
    profitStop2.setAttribute('stop-color', CHART_COLORS.SUCCESS);
    profitStop2.setAttribute('stop-opacity', '0.6');

    profitGradient.appendChild(profitStop1);
    profitGradient.appendChild(profitStop2);

    // Gradiente para pérdidas
    const lossGradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    lossGradient.setAttribute('id', 'loss-gradient');
    lossGradient.setAttribute('x1', '0%');
    lossGradient.setAttribute('y1', '0%');
    lossGradient.setAttribute('x2', '0%');
    lossGradient.setAttribute('y2', '100%');

    const lossStop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    lossStop1.setAttribute('offset', '0%');
    lossStop1.setAttribute('stop-color', CHART_COLORS.DANGER);
    lossStop1.setAttribute('stop-opacity', '0.9');

    const lossStop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    lossStop2.setAttribute('offset', '100%');
    lossStop2.setAttribute('stop-color', CHART_COLORS.DANGER);
    lossStop2.setAttribute('stop-opacity', '0.6');

    lossGradient.appendChild(lossStop1);
    lossGradient.appendChild(lossStop2);

    defs.appendChild(profitGradient);
    defs.appendChild(lossGradient);

    // Filtro de sombra
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'profit-shadow');
    
    const dropShadow = document.createElementNS('http://www.w3.org/2000/svg', 'feDropShadow');
    dropShadow.setAttribute('dx', '2');
    dropShadow.setAttribute('dy', '2');
    dropShadow.setAttribute('stdDeviation', '2');
    dropShadow.setAttribute('flood-opacity', '0.3');
    
    filter.appendChild(dropShadow);
    defs.appendChild(filter);

    svg.appendChild(defs);

    // Calcular escalas
    const maxProfit = Math.max(...data.map(d => d.profit));
    const minProfit = Math.min(...data.map(d => d.profit));
    const maxValue = Math.max(Math.abs(maxProfit), Math.abs(minProfit));
    
    const barWidth = chartWidth / data.length * 0.6;
    const barSpacing = chartWidth / data.length;

    if (maxValue === 0) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', (width / 2).toString());
      text.setAttribute('y', (height / 2).toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('class', 'text-slate-400 text-sm');
      text.textContent = 'No hay datos de rentabilidad disponibles';
      svg.appendChild(text);
      return;
    }

    // Crear grupo principal
    const chartGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    chartGroup.setAttribute('transform', `translate(${margin.left}, ${margin.top})`);

    // Línea base (cero)
    const zeroY = chartHeight / 2;
    const zeroLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    zeroLine.setAttribute('x1', '0');
    zeroLine.setAttribute('y1', zeroY.toString());
    zeroLine.setAttribute('x2', chartWidth.toString());
    zeroLine.setAttribute('y2', zeroY.toString());
    zeroLine.setAttribute('stroke', CHART_COLORS.DARK_GRAY);
    zeroLine.setAttribute('stroke-width', '2');
    chartGroup.appendChild(zeroLine);

    // Líneas de grilla
    const gridLines = [-0.8, -0.4, 0.4, 0.8];
    gridLines.forEach(ratio => {
      const y = zeroY - (ratio * (chartHeight / 2));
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

    // Crear barras y puntos para línea de tendencia
    const trendPoints: Array<{x: number, y: number}> = [];

    data.forEach((item, index) => {
      const x = index * barSpacing + (barSpacing - barWidth) / 2;
      const profitRatio = item.profit / maxValue;
      const barHeight = Math.abs(profitRatio) * (chartHeight / 2);
      const isProfit = item.profit >= 0;
      const y = isProfit ? zeroY - barHeight : zeroY;

      // Punto para línea de tendencia
      trendPoints.push({
        x: x + barWidth / 2,
        y: zeroY - (profitRatio * (chartHeight / 2))
      });

      // Crear grupo para cada barra
      const barGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      barGroup.setAttribute('class', 'transition-transform duration-300 hover:scale-105 cursor-pointer');

      // Barra principal
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x.toString());
      rect.setAttribute('y', y.toString());
      rect.setAttribute('width', barWidth.toString());
      rect.setAttribute('height', barHeight.toString());
      rect.setAttribute('fill', isProfit ? 'url(#profit-gradient)' : 'url(#loss-gradient)');
      rect.setAttribute('stroke', CHART_COLORS.WHITE);
      rect.setAttribute('stroke-width', '1');
      rect.setAttribute('filter', 'url(#profit-shadow)');
      rect.setAttribute('rx', '3');

      // Tooltip
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${item.month}: ${formatCurrency(item.profit)}\nIngresos: ${formatCurrency(item.income)}\nGastos: ${formatCurrency(item.expenses)}`;

      barGroup.appendChild(rect);
      barGroup.appendChild(title);
      chartGroup.appendChild(barGroup);

      // Etiqueta del eje X
      const labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      labelText.setAttribute('x', (x + barWidth / 2).toString());
      labelText.setAttribute('y', (chartHeight + 20).toString());
      labelText.setAttribute('text-anchor', 'middle');
      labelText.setAttribute('class', 'text-xs fill-slate-700');
      labelText.textContent = item.month;
      chartGroup.appendChild(labelText);

      // Valor sobre/bajo la barra
      const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      valueText.setAttribute('x', (x + barWidth / 2).toString());
      valueText.setAttribute('y', isProfit ? (y - 5).toString() : (y + barHeight + 15).toString());
      valueText.setAttribute('text-anchor', 'middle');
      valueText.setAttribute('class', `text-xs font-medium ${isProfit ? 'fill-green-600' : 'fill-red-600'}`);
      valueText.textContent = formatCurrency(item.profit);
      chartGroup.appendChild(valueText);
    });

    // Línea de tendencia
    if (showTrendLine && trendPoints.length > 1) {
      const pathData = trendPoints.map((point, index) => 
        `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
      ).join(' ');

      const trendLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      trendLine.setAttribute('d', pathData);
      trendLine.setAttribute('stroke', CHART_COLORS.INFO);
      trendLine.setAttribute('stroke-width', '3');
      trendLine.setAttribute('fill', 'none');
      trendLine.setAttribute('stroke-dasharray', '5,5');
      trendLine.setAttribute('opacity', '0.8');
      chartGroup.appendChild(trendLine);

      // Puntos en la línea de tendencia
      trendPoints.forEach(point => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', point.x.toString());
        circle.setAttribute('cy', point.y.toString());
        circle.setAttribute('r', '4');
        circle.setAttribute('fill', CHART_COLORS.INFO);
        circle.setAttribute('stroke', CHART_COLORS.WHITE);
        circle.setAttribute('stroke-width', '2');
        chartGroup.appendChild(circle);
      });
    }

    // Título del eje Y
    const yLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    yLabel.setAttribute('x', '0');
    yLabel.setAttribute('y', '0');
    yLabel.setAttribute('transform', `translate(-50, ${chartHeight / 2}) rotate(-90)`);
    yLabel.setAttribute('text-anchor', 'middle');
    yLabel.setAttribute('class', 'text-sm font-medium fill-slate-700');
    yLabel.textContent = 'Utilidad (MXN)';
    chartGroup.appendChild(yLabel);

    svg.appendChild(chartGroup);

  }, [data, height, showTrendLine]);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        <p>No hay datos de rentabilidad disponibles</p>
      </div>
    );
  }

  const totalProfit = data.reduce((sum, item) => sum + item.profit, 0);
  const averageProfit = totalProfit / data.length;
  const profitableMonths = data.filter(item => item.profit > 0).length;

  return (
    <div className="w-full">
      <svg
        ref={svgRef}
        width="100%"
        height={height}
        className="overflow-visible"
      />
      
      {/* Métricas resumen */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div className="text-center">
          <p className="text-slate-600">Utilidad Total</p>
          <p className={`font-bold text-lg ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(totalProfit)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-slate-600">Promedio Mensual</p>
          <p className={`font-bold text-lg ${averageProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(averageProfit)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-slate-600">Meses Rentables</p>
          <p className="font-bold text-lg text-blue-600">
            {profitableMonths}/{data.length}
          </p>
        </div>
      </div>
    </div>
  );
};