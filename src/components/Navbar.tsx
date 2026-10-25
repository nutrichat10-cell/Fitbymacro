import React from 'react';

interface NavbarProps {
  onOpenFunnel: () => void;
  onOpenPersonalDashboard?: () => void;
  onOpenDashboardAccess?: () => void;
}

/**
 * Navbar is unified with the fixed gliding header in OpeningScreen,
 * ensuring seamless brand logo presence and fluid scroll coordination across mobile and desktop.
 */
export const Navbar: React.FC<NavbarProps> = () => {
  return null;
};

export default Navbar;
