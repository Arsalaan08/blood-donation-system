import React from "react";

function Loader({ label = "Loading…" }) {
  return (
    <div className="sb-loader-wrapper">
      <div className="sb-loader" />
      <p>{label}</p>
    </div>
  );
}

export default Loader;
