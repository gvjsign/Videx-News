import React from 'react';
import { PartnersPage } from './PartnersPage';

export const CareersPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return <PartnersPage onBack={onBack} />;
};

export { PartnersPage };
