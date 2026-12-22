// How to open the finished page on each system.
export function openCommand(file, platform = process.platform) {
  // cmd.exe reads & and ( ) in an unquoted path as syntax: quote it ourselves.
  if (platform === 'win32') return { cmd: 'cmd', args: ['/d', '/s', '/c', `"start "" "${file}""`], options: { windowsVerbatimArguments: true } };
  return { cmd: platform === 'darwin' ? 'open' : 'xdg-open', args: [file], options: {} };
}
