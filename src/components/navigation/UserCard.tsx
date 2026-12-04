import { LogoutOutlined, StarFilled } from '@ant-design/icons';

interface Props {
  initials: string;
  name: string;
  detail: string;
  showStar?: boolean;
  onSignOut?: () => void;
}

export default function UserCard({ initials, name, detail, showStar, onSignOut }: Props) {
  return (
    <div className="user-card">
      <span className="user-card-avatar">{initials}</span>
      <div className="user-card-info">
        <span className="user-card-name">{name}</span>
        <span className="user-card-detail">
          {showStar && <StarFilled className="user-card-star" />}
          {detail}
        </span>
      </div>
      {onSignOut && (
        <button
          type="button"
          className="user-card-sign-out"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          onClick={onSignOut}
        >
          <LogoutOutlined />
        </button>
      )}
    </div>
  );
}
