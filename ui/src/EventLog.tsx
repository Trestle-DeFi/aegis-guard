import React from 'react';

interface EventLogProps {
  events: string[];
}

export function EventLog({ events }: EventLogProps) {
  return (
    <div className="panel-content">
      <div className="panel-header">
        <h2>📜 Event Log</h2>
        <span className="event-count">{events.length} events</span>
      </div>
      <div className="event-log">
        {events.length === 0 ? (
          <p className="empty">No events yet. Perform actions to see events here.</p>
        ) : (
          events.map((event, i) => (
            <div key={i} className="event-entry">
              <span className="event-time">{event.split(']')[0]}]</span>
              <span className="event-message">{event.split(']')[1]?.trim() || event}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}