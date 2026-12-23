import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  titulo: string;
  alCerrar: () => void;
  children: ReactNode;
}

export default function Modal({ titulo, alCerrar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialogo = ref.current!;
    if (!dialogo.open) dialogo.showModal();
    (dialogo.querySelector('input') ?? dialogo.querySelector('button'))?.focus();
    return () => dialogo.close();
  }, []);
  return (
    <dialog ref={ref} className="modal" aria-label={titulo} onCancel={(e) => { e.preventDefault(); alCerrar(); }}>
      {children}
    </dialog>
  );
}
