// Runs before the dev server and the build, so an old Node.js gives a clear message.
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`\nThis project needs Node.js 22.13 or newer. You have ${process.versions.node}.\nInstall it from https://nodejs.org, or run "nvm install" in this folder if you use nvm.\n`);
  process.exit(1);
}
