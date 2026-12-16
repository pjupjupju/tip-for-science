import { gql } from '@apollo/client';
import { AuthQueryName } from './authQuery';

export const updateUserRefetchOptions = {
  refetchQueries: [AuthQueryName],
  awaitRefetchQueries: true,
};

export const UPDATE_USER_MUTATION = gql`
  mutation SignUpMutation(
    $email: String
    $oldPassword: String
    $newPassword: String
    $age: Int
    $gender: String
    $language: String
    $nationality: String
  ) {
    updateUser(
      email: $email
      oldPassword: $oldPassword
      newPassword: $newPassword
      age: $age
      gender: $gender
      language: $language
      nationality: $nationality
    )
  }
`;
