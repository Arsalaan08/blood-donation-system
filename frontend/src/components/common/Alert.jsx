import React from "react";
import PropTypes from "prop-types";

function Alert({ message, type = "info" }) {
  if (!message) return null;
  return <div className={`sb-alert sb-alert-${type}`}>{message}</div>;
}

Alert.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(["info", "success", "error", "warning"]),
};

export default Alert;
