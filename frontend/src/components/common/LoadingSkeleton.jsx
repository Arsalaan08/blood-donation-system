import React from "react";
import PropTypes from "prop-types";

function LoadingSkeleton({ rows = 3, className = "" }) {
  return (
    <div className={["sb-skeleton-grid", className].join(" ")}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="sb-skeleton-card" />
      ))}
    </div>
  );
}

LoadingSkeleton.propTypes = {
  rows: PropTypes.number,
  className: PropTypes.string,
};

export default LoadingSkeleton;
