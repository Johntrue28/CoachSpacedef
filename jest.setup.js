/* global jest */
// Device storage is not available in unit tests: use the in-memory mock shipped with the package.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Gestures and animations run natively; unit tests use the mocks the libraries ship.
require('react-native-gesture-handler/jestSetup');
// The Reanimated mock needs native parts that unit tests lack; these few calls are all the app uses.
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (component) => component },
    useSharedValue: (value) => ({ value }),
    useAnimatedStyle: () => ({}),
    withTiming: (value) => value,
    isSharedValue: () => false,
  };
});
