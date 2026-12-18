const Message = ({ type = 'error', text = '', list = [] }) => {
  if (!text && (!list || list.length === 0)) return null;

  const className = type === 'success' ? 'alert alert-success' : 'alert alert-error';
  const role = type === 'success' ? 'status' : 'alert';

  return (
    <div className={className} role={role}>
      {text && <p className="alert-title">{text}</p>}
      {list && list.length > 0 && (
        <ul>
          {list.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Message;
