import React from 'react';
import { CartesianMarkerProps, ResponsiveWrapper } from '@nivo/core';
import { Line, LineSvgProps } from '@nivo/line';
import { getScore } from '../../helpers';

interface ScoreChartProps {
  currentTip: number;
  correctAnswer: number;
  previousTips?: number[];
}

const chartMargin = {
  top: 50,
  right: 50,
  bottom: 50,
  left: 50,
};

const chartColors = { datum: 'color' };
const scoreScale = { type: 'linear', min: 0, max: 100 } as const;
const scoreAxis = {
  tickValues: [0, 100],
  legend: 'score',
  legendPosition: 'middle' as const,
  legendOffset: -15,
};

function uniqMarkers(markers: CartesianMarkerProps[]) {
  const seen = new Set<string>();
  const out: CartesianMarkerProps[] = [];

  for (const m of markers) {
    const key = `${m.axis}:${String(m.value)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(m);
  }
  return out;
}

const markerTransform = (score: number, plotHeight: number) => {
  const scale = score / 100;
  return `translateY(${plotHeight * (1 - scale)}px) scaleY(${scale})`;
};

const getMarkers = (
  currentTip: number,
  correctAnswer: number,
  previousTips: number[],
  plotHeight: number
) => {
  const score = getScore(currentTip, correctAnswer);
  const baseMarkers: CartesianMarkerProps[] = [
    {
      axis: 'x',
      value: Number(currentTip),
      lineStyle: {
        stroke: '#5CC8F9',
        strokeWidth: 2,
        transform: markerTransform(score, plotHeight),
      },
    },
    {
      axis: 'x',
      value: correctAnswer,
      lineStyle: { stroke: '#fff', strokeWidth: 2 },
    },
    {
      axis: 'y',
      value: score,
      legend: `+${score.toFixed(2)}`,
      textStyle: {
        fill: '#feff00',
        transform: `scale(2, 2) translate(50px, -10px)`,
      },
      lineStyle: {
        stroke: '#feff00',
        strokeWidth: 1,
        transform: `scaleX(${0.4 * (currentTip / correctAnswer)})`,
      },
    },
  ];

  const previousTipsMarkers: CartesianMarkerProps[] = previousTips.map((tip) => ({
    axis: 'x',
    value: Number(tip),
    lineStyle: {
      stroke: '#FF0070',
      strokeWidth: 1,
      transform: markerTransform(getScore(tip, correctAnswer) || 10, plotHeight),
    },
  }));

  return uniqMarkers([...baseMarkers, ...previousTipsMarkers]);
};

const ScoreChart = ({
  currentTip,
  correctAnswer,
  previousTips = [],
}: ScoreChartProps) => {
  const tipScale = { type: 'linear', min: 0, max: correctAnswer * 2.5 } as const;
  const tipValues = Array.from(new Set([currentTip, correctAnswer]));
  const higherTip = Math.max(currentTip, correctAnswer);

  const data = [
    {
      id: 'exp',
      color: '#F7CE46',
      data: [
        {
          x: 0.5 * correctAnswer,
          y: 0,
        },
        {
          x: 0.625 * correctAnswer,
          y: getScore(0.625 * correctAnswer, correctAnswer),
        },
        {
          x: 0.75 * correctAnswer,
          y: getScore(0.75 * correctAnswer, correctAnswer),
        },
        {
          x: 0.875 * correctAnswer,
          y: getScore(0.875 * correctAnswer, correctAnswer),
        },
        {
          x: correctAnswer,
          y: 100,
        },
      ],
    },
    {
      id: 'lin',
      color: '#F7CE45',
      data: [
        {
          x: correctAnswer,
          y: 100,
        },
        {
          x: 2 * correctAnswer,
          y: 0,
        },
      ],
    },
  ];
  return (
    <ResponsiveWrapper>
      {({ width, height }) => {
        const verticalMargin = Math.max(20, Math.min(50, (height - 100) / 2));
        const margin = {
          ...chartMargin,
          top: verticalMargin,
          bottom: Math.max(28, verticalMargin),
          right: width < 280 ? 18 : chartMargin.right,
        };
        const plotWidth = width - margin.left - margin.right;
        const tickDistance =
          (plotWidth * Math.abs(currentTip - correctAnswer)) / tipScale.max;
        const labelWidth =
          Math.max(...tipValues.map((value) => String(value).length)) * 7.2;
        const tipAxis: LineSvgProps['axisBottom'] = { tickValues: tipValues };

        if (width < 400 && tipValues.length === 2 && tickDistance < labelWidth) {
          tipAxis.renderTick = ({ value, x, y, lineY, textY }) => (
            <g transform={`translate(${x},${y})`}>
              <line y2={lineY} stroke="#555" />
              <text
                y={textY}
                dominantBaseline="text-before-edge"
                textAnchor={Number(value) < higherTip ? 'end' : 'start'}
                fill="#aaa"
              >
                {value}
              </text>
            </g>
          );
        }

        const plotHeight = height - margin.top - margin.bottom;
        const markers = getMarkers(
          currentTip,
          correctAnswer,
          previousTips,
          plotHeight
        );

        return (
          <Line
            height={height}
            width={width}
            enableArea={true}
            colors={chartColors}
            yScale={scoreScale}
            xScale={tipScale}
            axisBottom={tipAxis}
            axisLeft={scoreAxis}
            data={data}
            margin={margin}
            enableGridX={false}
            enableGridY={false}
            enablePoints={false}
            curve="monotoneX"
            markers={markers}
          />
        );
      }}
    </ResponsiveWrapper>
  );
};

export { ScoreChart };
