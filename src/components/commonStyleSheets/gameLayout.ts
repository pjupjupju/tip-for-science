import type { CSSObject } from '@mui/material/styles';

export const gameLayoutStyles: CSSObject = {
  '.game-viewport, .game-viewport.MuiContainer-root': {
    position: 'relative',
    height: ['100vh', '100dvh'],
    overflow: ['hidden', 'clip'],
    boxSizing: 'border-box',
  },

  '.tutorial-slide': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },

  '.tutorial-content': {
    flex: 1,
    width: '100%',
    minHeight: 0,
  },

  '.tutorial-stepper, .tutorial-heading, .tutorial-actions, .game-result-actions, .game-answer, .tutorial-answer': {
    flexShrink: 0,
  },

  '.game-question, .game-result, .game-result-details, .game-viewport .game-image, .game-viewport img.tutorial-image': {
    minHeight: 0,
  },

  '.game-chart': {
    flex: 'none',
    width: '100%',
    height: 'var(--score-chart-height, 200px)',
  },

  '.tutorial-result-visuals, .game-result-image': {
    display: 'contents',
  },

  '.game-question-heading, .game-fact, .tutorial-heading, .tutorial-copy, .tutorial-paragraphs': {
    overflowWrap: 'anywhere',
  },

  // The results screens exceed the available height on shorter desktop windows.
  '@media (min-width: 501px) and (max-height: 760px)': {
    '.game-result, .tutorial-result': {
      '--score-chart-height': '160px',
    },
    '.game-viewport .game-fact': {
      fontSize: '16px',
      lineHeight: 1.35,
      marginBottom: '12px',
    },
    '.game-viewport .game-score-message': {
      marginBottom: '8px',
    },
    '.tutorial-result .tutorial-heading > p': {
      paddingBlock: '8px',
    },
  },

  '@media (max-width: 400px) and (max-height: 740px)': {
    '.tutorial-result': {
      '--score-chart-height': '144px',
    },
    '.tutorial-result .game-fact': {
      fontSize: '14px',
      lineHeight: 1.35,
      marginBottom: '8px',
    },
    '.tutorial-result .tutorial-heading': {
      minHeight: '44px',
    },
    '.tutorial-result .tutorial-heading > p': {
      fontSize: '17px',
      lineHeight: 1.3,
      padding: '8px 4px',
    },
    '.tutorial-result .tutorial-heading span': {
      fontSize: 'inherit',
    },
    '.tutorial-result .tutorial-image': {
      minHeight: 'min(14dvh, 82px)',
    },
    '.tutorial-result .game-chart': {
      marginBlockStart: '12px',
    },
    '.tutorial-result .tutorial-copy': {
      paddingInline: 0,
    },
  },

  '@media (max-width: 360px) and (max-height: 620px)': {
    '.game-result': {
      '--score-chart-height': '144px',
    },
    '.game-result .game-fact': {
      fontSize: '14px',
      lineHeight: 1.35,
      marginBottom: '8px',
    },
    '.game-result .game-score-message': {
      marginBottom: '8px',
    },
    '.tutorial-paragraphs > p': {
      fontSize: '17px',
      lineHeight: 1.4,
      marginBlock: '0 12px',
    },
    '.tutorial-score': {
      '--score-chart-height': '160px',
    },
    '.tutorial-score .tutorial-heading, .tutorial-elephant-result .tutorial-heading': {
      minHeight: '52px',
    },
    '.tutorial-score .tutorial-heading > p, .tutorial-elephant-result .tutorial-heading > p': {
      fontSize: '20px',
      lineHeight: 1.3,
      padding: '8px 4px',
    },
    '.tutorial-score .tutorial-heading span, .tutorial-elephant-result .tutorial-heading span': {
      fontSize: 'inherit',
    },
    '.tutorial-score .tutorial-copy, .tutorial-elephant-result .tutorial-copy': {
      padding: '12px 8px',
    },
  },

  '@media (min-width: 500px) and (max-height: 480px) and (orientation: landscape)': {
    '.game-end .game-end-message': {
      marginBlock: '12px',
    },
    '.game-end .game-end-actions': {
      marginTop: '12px',
    },
    '.game-viewport .tutorial-content > .MuiContainer-root': {
      padding: '8px 16px',
    },
    '.game-viewport .tutorial-stepper': {
      paddingBlock: '2px',
    },
    '.tutorial-stepper > .MuiStack-root': {
      marginBlock: 0,
    },
    '.game-viewport .tutorial-heading': {
      gridArea: 'heading',
      minHeight: 0,
    },
    '.game-viewport .tutorial-heading > p': {
      fontSize: '17px',
      lineHeight: 1.3,
      margin: 0,
      padding: '4px',
    },
    '.game-viewport .tutorial-heading span, .game-viewport .tutorial-copy span': {
      fontSize: 'inherit',
    },
    '.game-viewport .tutorial-copy, .game-viewport .game-fact, .game-viewport .tutorial-paragraphs > p': {
      fontSize: '15px',
      lineHeight: 1.35,
      marginBlock: '0 8px',
      padding: 0,
    },
    '.tutorial-copy': {
      gridArea: 'copy',
      alignSelf: 'center',
    },
    '.tutorial-examples.MuiBox-root': {
      flexDirection: 'row',
      paddingBlock: '8px',
    },
    '.tutorial-examples > div': {
      flex: 1,
      flexDirection: 'column',
      justifyContent: 'flex-start',
      gap: '8px',
    },
    '.tutorial-examples img': {
      order: '-1',
      width: 'clamp(42px, 16dvh, 75px)',
    },
    '.tutorial-examples > div > p': {
      fontSize: '15px',
      lineHeight: 1.35,
    },
    '.tutorial-story > .MuiStack-root, .tutorial-score > .MuiStack-root, .tutorial-result > .MuiStack-root, .tutorial-question > .MuiStack-root, .game-viewport .game-result': {
      display: 'grid',
      gap: '8px',
      gridTemplateColumns: 'minmax(0, 4fr) minmax(0, 6fr)',
    },
    '.tutorial-story > .MuiStack-root, .tutorial-score > .MuiStack-root, .tutorial-result > .MuiStack-root': {
      gridTemplateAreas: "'media heading' 'media copy' 'actions actions'",
      gridTemplateRows: 'auto minmax(0, 1fr) auto',
    },
    '.tutorial-question > .MuiStack-root': {
      gridTemplateAreas: "'media heading' 'media answer'",
      gridTemplateRows: 'auto minmax(0, 1fr)',
    },
    '.tutorial-actions': {
      gridArea: 'actions',
    },
    '.tutorial-answer': {
      gridArea: 'answer',
      alignSelf: 'center',
    },
    '.game-viewport .tutorial-image, .tutorial-score .game-chart, .tutorial-result-visuals': {
      gridArea: 'media',
      minHeight: 0,
    },
    '.game-viewport img.tutorial-image': {
      width: '100%',
      height: '100%',
      maxHeight: '100%',
      padding: 0,
    },
    '.tutorial-score .game-chart': {
      height: 'min(200px, 58dvh)',
      alignSelf: 'center',
    },
    '.tutorial-result-visuals': {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
    '.tutorial-result-visuals .game-chart': {
      height: 'min(144px, 42dvh)',
    },
    '.tutorial-result-visuals .tutorial-image': {
      minHeight: 0,
    },
    '.game-viewport .game-result': {
      gridTemplateAreas: "'score score' 'image details' 'chart details'",
      gridTemplateRows: 'auto minmax(0, 1fr) auto',
    },
    '.game-viewport .game-result-heading': {
      gridArea: 'score',
      minHeight: 0,
    },
    '.game-result-heading > p': {
      paddingBlock: '4px',
    },
    '.game-result-image': {
      display: 'block',
      gridArea: 'image',
      alignSelf: 'stretch',
      position: 'relative',
      minHeight: 0,
    },
    '.game-viewport .game-result-image > .game-image': {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      maxHeight: 'none',
    },
    '.game-viewport .game-result-details': {
      display: 'contents',
    },
    '.game-result .game-chart': {
      gridArea: 'chart',
      height: 'min(144px, 42dvh)',
    },
    '.game-result-text': {
      gridArea: 'details',
      alignSelf: 'center',
    },
  },

  '@media (min-width: 500px) and (max-height: 340px) and (orientation: landscape)': {
    '.game-viewport .game-question': {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 4fr) minmax(0, 6fr)',
      gridTemplateRows: 'auto minmax(0, 1fr)',
    },
    '.game-question-heading': {
      gridColumn: '1 / -1',
    },
    '.game-question > .game-image': {
      justifySelf: 'center',
    },
    '.game-question > .game-answer': {
      alignSelf: 'center',
    },
  },
};
