import React from "react";

export const LogErrorInRed = (screenName, msg) => {
  console.log(`\u001b[1;31m${screenName}|ERROR -${msg}\u001b[0m`);
};
export const LogNormalDarkGreen = (screenName, msg) => {
  console.log(`\u001b[1;33m${screenName}|${msg}\u001b[0m`);
};
export const LogSepecificPink = (screenName, msg) => {
  console.log(`\u001b[1;35m${screenName}|${msg}\u001b[0m`);
};
export const LogResponseGreen = (screenName, msg) => {
  console.log(`\u001b[1;32m${screenName}|${msg}\u001b[0m`);
};
