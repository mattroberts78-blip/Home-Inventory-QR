"use client";

type ConfirmSubmitButtonProps = {
  children: React.ReactNode;
  message: string;
};

export function ConfirmSubmitButton({ children, message }: ConfirmSubmitButtonProps) {
  return (
    <button
      className="danger-button"
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
