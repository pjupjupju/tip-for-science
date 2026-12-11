import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { question } from '../../components/Game/mockData';
import { MY_SCORE_QUERY, QUESTION_QUERY, SAVE_MUTATION } from '../../gql';
import { UserRole } from '../../types';
import { Play } from '.';

const user = {
  id: 'storybook-player',
  email: 'player@example.test',
  role: UserRole.player,
  slug: 'storybook-player',
};

const mocks = [
  {
    request: { query: QUESTION_QUERY },
    result: {
      data: {
        getNextQuestion: {
          ...question,
          id: 'storybook-question',
          rId: 1,
          gId: 1,
          timeLimit: null,
        },
      },
    },
    maxUsageCount: Infinity,
  },
  {
    request: { query: MY_SCORE_QUERY },
    result: { data: { getMyScore: 13.12 } },
    maxUsageCount: Infinity,
  },
  {
    request: { query: SAVE_MUTATION },
    variableMatcher: () => true,
    result: { data: { saveTip: 'ok' } },
    maxUsageCount: Infinity,
  },
];

export default { title: 'pages/Play', component: Play };

export const Default = () => (
  <MockedProvider mocks={mocks}>
    <Play user={user} />
  </MockedProvider>
);
