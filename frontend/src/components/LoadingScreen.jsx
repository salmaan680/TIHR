const LoadingScreen = ({ label = 'Loading workspace...' }) => (
  <div className="screen-center">
    <div className="loader-ring" />
    <p>{label}</p>
  </div>
);

export default LoadingScreen;
