import React from 'react';
import { useMutation } from '@apollo/client';
import Helmet from 'react-helmet';
import { FormattedMessage } from 'react-intl';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { useNavigate } from 'react-router-dom';
import { MenuButton, Container } from '../../components';
import { TargetImage } from '../../components/TargetImage';
import { UPDATE_USER_MUTATION, updateUserRefetchOptions } from '../../gql';
import { DEFAULT_LANGUAGE, getUserLanguage } from '../../language';
import { User, UserRole } from '../../types';

interface HomeProps {
  user: User | null;
  onLogOut: Function;
}

const Home = ({ user, onLogOut }: HomeProps) => {
  const isSignedIn = !!user;
  const navigate = useNavigate();
  const [updateUser, { loading, error }] = useMutation(
    UPDATE_USER_MUTATION,
    updateUserRefetchOptions
  );

  const handleClickAbout = () => {
    navigate('/about');
  };

  const handleClickDashboard = () => {
    navigate('/dashboard');
  };

  const handleClickPlay = () => {
    navigate('/play');
  };

  const handleClickProfile = () => {
    navigate('/profile');
  };

  const handleClickSignUp = () => {
    navigate('/signup');
  };

  const handleClickLogOut = () => {
    onLogOut();
  };

  const handleSwitchToEnglish = () => {
    updateUser({ variables: { language: DEFAULT_LANGUAGE } }).catch(() => undefined);
  };

  const buttonStyles = { flex: 1 };

  return (
    <Container>
      <Helmet title="Home"></Helmet>
      <TargetImage />
      <Box
        display="flex"
        flexDirection="column"
        justifyContent="center"
        height="100%"
        width="100%"
        boxSizing="border-box"
        p={3}
      >
        <Box
          sx={{ flexGrow: 2 }}
          display="flex"
          flexDirection="column"
          justifyContent="center"
        >
          <Typography
            textAlign="left"
            color="#D6D6D6"
            fontWeight={900}
            lineHeight="0.85em"
            mx="auto"
            fontSize="min(16vw, 80px)"
          >
            TIP FOR <br />
            SCIENCE
          </Typography>
        </Box>
        <Stack flexDirection="column" flexGrow={1} flexShrink={0} spacing={1}>
          <Stack direction="row" spacing={1}>
            <MenuButton sx={buttonStyles} onClick={handleClickAbout}>
              <FormattedMessage
                id="app.home.menu.tutorial"
                defaultMessage="Tutorial"
                description="Tutorial button"
              />
            </MenuButton>
            {isSignedIn && (
              <MenuButton sx={buttonStyles} onClick={handleClickProfile}>
                <FormattedMessage
                  id="app.home.menu.profile"
                  defaultMessage="Profile"
                  description="Profile button"
                />
              </MenuButton>
            )}
          </Stack>
          {isSignedIn && (
            <>
              {user && user.role === UserRole.admin && (
                <MenuButton onClick={handleClickDashboard} primary>
                  <FormattedMessage
                    id="app.home.menu.dashboard"
                    defaultMessage="Dashboard"
                    description="Dashboard button"
                  />
                </MenuButton>
              )}
              {user && user.role !== UserRole.admin && (
                <MenuButton onClick={handleClickPlay} primary>
                  <FormattedMessage
                    id="app.home.menu.play"
                    defaultMessage="Play"
                    description="Play button"
                  />
                </MenuButton>
              )}
              <MenuButton onClick={handleClickLogOut}>
                <FormattedMessage
                  id="app.home.menu.logout"
                  defaultMessage="Log out"
                  description="Logout button"
                />
              </MenuButton>
              {getUserLanguage(user.language) !== DEFAULT_LANGUAGE && (
                <Stack alignItems="center" pt={3}>
                  <Link
                    component="button"
                    type="button"
                    lang="en"
                    color="primary"
                    fontSize={14}
                    onClick={handleSwitchToEnglish}
                    disabled={loading}
                  >
                    Switch to English
                  </Link>
                  {error && (
                    <Typography role="alert" color="error">
                      <FormattedMessage
                        id="app.settings.menu.saveError"
                        defaultMessage="Could not save your settings. Try again."
                      />
                    </Typography>
                  )}
                </Stack>
              )}
            </>
          )}
          {!isSignedIn && (
            <MenuButton onClick={handleClickSignUp} primary>
              <FormattedMessage
                id="app.home.menu.signup"
                defaultMessage="Sign up"
                description="Sign up"
              />
            </MenuButton>
          )}
        </Stack>
      </Box>
    </Container>
  );
};
export { Home };
