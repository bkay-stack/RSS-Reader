import React from "react";

const Footer = () => {
  return (
    <footer className="border-t border-border py-6 px-6 text-center">
      <p className="text-xs text-text-tertiary">
        © {new Date().getFullYear()} Frontpage · Privacy · Terms
      </p>
    </footer>
  );
};

export default Footer;
