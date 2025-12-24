const Snackbar = ({ message, type = "info", onClose }) => {
    if (!message) return null;
  
    const colors = {
      success: "bg-green-600",
      error: "bg-red-600",
      info: "bg-gray-900",
    };
  
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div
          className={`${colors[type]} text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-4`}
        >
          <span className="text-sm font-medium">{message}</span>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>
    );
  };
  
  export default Snackbar;
  