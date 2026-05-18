import React from "react";
import PropTypes from "prop-types";

function Input({ label, id, error, className = "", ...props }) {
  return (
    <label className={["sb-form-group", className].join(" ")} htmlFor={id}>
      {label && <span className="sb-label">{label}</span>}
      <input id={id} className={["sb-input", error ? "sb-input-error" : ""].join(" ")} {...props} />
      {error && <span className="sb-error-text">{error}</span>}
    </label>
  );
}

Input.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string.isRequired,
  error: PropTypes.string,
  className: PropTypes.string,
};

export default Input;
