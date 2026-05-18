import React from "react";
import PropTypes from "prop-types";

function Select({ label, id, options = [], error, className = "", ...props }) {
  return (
    <label className={["sb-form-group", className].join(" ")} htmlFor={id}>
      {label && <span className="sb-label">{label}</span>}
      <select id={id} className={["sb-select", error ? "sb-input-error" : ""].join(" ")} {...props}>
        {options.map((option) => (
          <option key={option.value || option} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
      {error && <span className="sb-error-text">{error}</span>}
    </label>
  );
}

Select.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string.isRequired,
  options: PropTypes.array,
  error: PropTypes.string,
  className: PropTypes.string,
};

export default Select;
