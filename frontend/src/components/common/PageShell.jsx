import React from "react";
import PropTypes from "prop-types";

function PageShell({ title, subtitle, children, footer }) {
  return (
    <main className="sb-page-shell">
      {(title || subtitle) && (
        <section className="sb-page-header">
          {title && <h1>{title}</h1>}
          {subtitle && <p>{subtitle}</p>}
        </section>
      )}
      <section className="sb-page-content">{children}</section>
      {footer && <footer className="sb-page-footer">{footer}</footer>}
    </main>
  );
}

PageShell.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired,
  footer: PropTypes.node,
};

export default PageShell;
