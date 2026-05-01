export interface IUserPublic {
  _id: string;
  email: string;
  name: string;
  skills: string[];
  experienceLevel: 'Junior' | 'Mid' | 'Senior';
  preferredLocation: string;
  role: 'user' | 'admin';
  createdAt: Date;
}