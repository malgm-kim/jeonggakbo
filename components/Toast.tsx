type ToastProps = {
    message: string | null;
  };
  
  export default function Toast({ message }: ToastProps) {
    if (!message) return null;
  
    return (
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
        <div className="bg-grass text-chalk text-sm font-bold px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2">
          <span>✓</span>
          {message}
        </div>
      </div>
    );
  }