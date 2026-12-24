import { countdown, isInPlay, teamScore } from '../utils'

function Team({ team, score, dim }) {
  return (
    <div className={`team ${dim ? 'team--dim' : ''}`}>
      <div className="team__id">
        {team?.image ? (
          <img className="team__flag" src={team.image} alt="" loading="lazy" />
        ) : (
          <span className="team__flag team__flag--blank" />
        )}
        <span className="team__name">{team?.short_name || team?.name || 'TBC'}</span>
      </div>
      <span className="team__score">{score || '—'}</span>
    </div>
  )
}

export function MatchCard({ match, onOpen, active, compact }) {
  const live = isInPlay(match)
  const batting = match.current_batting_team_id
  const soon = countdown(match.start_time)

  return (
    <button className={`card ${compact ? 'card--compact' : ''} ${active ? 'card--active' : ''}`} onClick={() => onOpen(match.match_id)}>
      <div className="card__top">
        <span className="card__desc">{match.description}</span>
        <span className="card__dot-sep">•</span>
        <span className="card__series">{match.series_name}</span>
        {live && <span className="dot" aria-label="in play" />}
      </div>

      <Team team={match.team1} score={teamScore(match.team1)} dim={batting && batting !== match.team1?.id} />
      <Team team={match.team2} score={teamScore(match.team2)} dim={batting && batting !== match.team2?.id} />

      <div className="card__status">
        <span className="card__status-text">{match.status || match.state_title}</span>
        {soon && <span className="card__soon">{soon}</span>}
      </div>

      <div className="card__foot">
        <span className="card__fmt">{match.format}</span>
        {match.venue?.ground && (
          <span className="card__venue">
            {match.venue.ground}
            {match.venue.city ? `, ${match.venue.city}` : ''}
          </span>
        )}
      </div>
    </button>
  )
}
