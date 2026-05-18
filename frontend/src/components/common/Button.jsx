import React from "react";
import PropTypes from "prop-types";

function Button({ children, variant = "primary", className = "", loading = false, ...props }) {
  return (
    <button
      className={["sb-button", `sb-button-${variant}`, className].join(" ")}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className="sb-spinner" /> : children}
    </button>
  );
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(["primary", "secondary", "danger", "ghost"]),
  className: PropTypes.string,
  loading: PropTypes.bool,
};

export default Button;
