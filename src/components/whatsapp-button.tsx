export default function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/919939452386?text=Hello%20Bhaiya%20Material,%20I%20want%20to%20inquire%20about%20materials%20prices."
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:scale-105 hover:bg-[#20ba5a] transition-all duration-300 group"
      aria-label="Contact us on WhatsApp"
    >
      {/* WhatsApp SVG Icon */}
      <svg
        className="h-7 w-7 fill-current"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.623-1.023-5.086-2.885-6.948C16.592 2.015 14.117 1 11.99 1c-5.451 0-9.88 4.437-9.884 9.8c-.002 1.83.504 3.609 1.469 5.169L2.59 20.364l4.057-1.21z" />
      </svg>
      
      {/* Floating Tooltip */}
      <span className="absolute right-16 scale-0 group-hover:scale-100 bg-stone-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md transition-all duration-200">
        Chat with Us
      </span>
    </a>
  );
}
