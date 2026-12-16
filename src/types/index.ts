export enum UserRole {
  admin = 'admin',
  player = 'player',
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  slug: string;
  age?: number;
  gender?: string;
  nextQuestionnaireAfterQuestion?: string;
  isQuestionnaireActive?: boolean;
  language?: string;
  nationality?: string;
}

export interface LanguageOption {
  id: string;
  lang: string;
  label: string;
}
