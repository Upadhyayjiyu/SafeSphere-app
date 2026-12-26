const appJson = require('./app.json');

module.exports = () => {
  const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  return {
    ...appJson,
    expo: {
      ...appJson.expo,
      ios: {
        ...appJson.expo.ios,
        config: {
          ...appJson.expo.ios?.config,
          googleMapsApiKey: googleMapsApiKey || appJson.expo.ios?.config?.googleMapsApiKey || '',
        },
      },
      android: {
        ...appJson.expo.android,
        config: {
          ...appJson.expo.android?.config,
          googleMapsApiKey: googleMapsApiKey || appJson.expo.android?.config?.googleMapsApiKey || '',
        },
      },
    },
  };
};
