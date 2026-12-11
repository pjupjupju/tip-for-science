import React from 'react';
import Helmet from 'react-helmet';
import { slideList } from './slideList';
import { Tutorial } from './Tutorial';

const About = () => {
  return (
    <>
      <Helmet title="Tutorial" />
      <Tutorial slideList={slideList} />
    </>
  );
};

export { About };
