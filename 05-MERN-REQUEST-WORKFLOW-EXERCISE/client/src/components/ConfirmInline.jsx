const ConfirmInline = ({
  prompt = 'Are you sure?',
  confirmLabel = 'Yes',
  cancelLabel = 'No',
  busy = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="confirm-box" role="region" aria-label="Confirmation">
      <p>{prompt}</p>
      <div className="actions">
        <button type="button" onClick={onConfirm} disabled={busy}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onCancel}
          disabled={busy}
        >
          {cancelLabel}
        </button>
      </div>
    </div>
  );
};

export default ConfirmInline;
