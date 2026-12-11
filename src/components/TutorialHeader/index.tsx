import Box from '@mui/material/Box';
import React, { ReactNode } from 'react';

interface TutorialHeaderProps {
  centerVertically?: boolean;
  children: ReactNode;
}

const headerStyles = {
  display: 'flex',
  minHeight: '80px',
  width: '100%',
  justifyContent: 'center',
};

const centeredHeaderStyles = { ...headerStyles, alignItems: 'center' };

const TutorialHeader = ({
  children,
  centerVertically = true,
}: TutorialHeaderProps) => (
  <Box
    className="tutorial-heading"
    sx={centerVertically ? centeredHeaderStyles : headerStyles}
  >
    {children}
  </Box>
);

export { TutorialHeader };
