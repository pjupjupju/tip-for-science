import React from 'react';
import Typography from '@mui/material/Typography';
import katex from 'katex';
import NumberFormat from 'react-number-format';
import 'katex/dist/katex.min.css';

const fontSizes = { xs: 16, sm: 20, md: 24 };

const renderFactText = (text: string) =>
  text.split(/(\\\([\s\S]*?\\\))/g).map((part, index) => {
    if (index % 2 === 0) return part;

    try {
      const html = katex.renderToString(part.slice(2, -2), { trust: false });
      return (
        <span key={index} dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
      );
    } catch (error) {
      if (error instanceof katex.ParseError) return part;
      throw error;
    }
  });

const FunFact = ({
  correctAnswer,
  fact,
}: {
  correctAnswer: number;
  fact: string;
}) => {
  const factPieces = fact.includes('{correct}')
    ? fact.split('{correct}')
    : [fact];

  return (
    <Typography
      className="game-fact"
      align="center"
      color="text.secondary"
      fontSize={fontSizes}
      mb={4}
    >
      {renderFactText(factPieces[0])}
      {factPieces.length > 1 && (
        <>
          <Typography
            component="span"
            color="white"
            fontSize="inherit"
          >
            <NumberFormat
              value={correctAnswer}
              displayType={'text'}
              thousandSeparator={' '}
            />
          </Typography>
          {renderFactText(factPieces[1])}
        </>
      )}
    </Typography>
  );
};

export { FunFact };
