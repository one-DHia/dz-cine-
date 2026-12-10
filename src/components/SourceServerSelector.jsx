import React from 'react';
import { STREAM_SERVERS } from '../services/streamProviders';
import { Server, Sparkles } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function SourceServerSelector({ activeServerId, onSelectServer }) {
  const { t } = usePlayer();

  return (
    <div className="player-server-selector">
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingInlineStart: 8, color: 'var(--text-muted)' }}>
        <Server size={14} />
        <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
          {t.player.serverLabel}
        </span>
      </div>

      {STREAM_SERVERS.map((server) => {
        const isActive = server.id === activeServerId;
        return (
          <button
            key={server.id}
            type="button"
            className={`server-pill ${isActive ? 'active' : ''}`}
            onClick={() => onSelectServer(server.id)}
            title={server.description}
          >
            {isActive && <Sparkles size={12} />}
            <span>{server.name}</span>
            <span
              style={{
                fontSize: '0.68rem',
                opacity: 0.85,
                background: isActive ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.08)',
                padding: '1px 5px',
                borderRadius: 4,
              }}
            >
              {server.tag}
            </span>
          </button>
        );
      })}
    </div>
  );
}
