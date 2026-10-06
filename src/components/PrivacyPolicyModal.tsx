import React from 'react';
import { LegalModal } from './LegalModal';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  return <LegalModal isOpen={isOpen} initialTab="privacy" onClose={onClose} />;
};
