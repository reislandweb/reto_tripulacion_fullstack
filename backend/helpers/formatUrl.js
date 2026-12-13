const formatUrl = () => {
  const clientUrl = process.env.CLIENT_URL;
  let clientOrigin;

  try {
    clientOrigin = new URL(clientUrl).origin;
  } catch {
    throw new Error("CLIENT_URL debe contener una URL absoluta válida");
  }
  console.log(clientOrigin);
  return clientOrigin;
};

module.exports = {
  formatUrl,
};
