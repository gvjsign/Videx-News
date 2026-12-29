export const detectAdBlocker = async (): Promise<boolean> => {
  try {
    const response = await fetch('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', {
      method: 'HEAD',
      mode: 'no-cors',
    });
    return false;
  } catch (error) {
    return true;
  }
};
