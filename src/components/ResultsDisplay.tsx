import React from 'react';
import { ResultsDisplayProps } from '../types';
import classNames from 'classnames';

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  error,
  onClear,
  showClearButton = true,
  showConfidence = true,
  showStatus = true,
  maxResults = 50,
  className,
  emptyText = 'No results yet. Start recording or convert a file to see results.',
  ...props
}) => {
  const handleClear = () => {
    onClear?.();
  };

  const formatConfidence = (confidence: number): string => {
    return `${(confidence * 100).toFixed(1)}%`;
  };

  const getStatusIcon = (isFinal: boolean): string => {
    return isFinal ? '✅' : '⏳';
  };

  const getStatusText = (isFinal: boolean): string => {
    return isFinal ? 'Final' : 'Interim';
  };

  const getStatusColor = (isFinal: boolean): string => {
    return isFinal ? '#27ae60' : '#f39c12';
  };

  const displayedResults = results.slice(-maxResults);

  if (error) {
    return (
      <div className={classNames('results-display', 'results-display--error', className)} {...props}>
        <div className="results-display__header">
          <h3>❌ Error</h3>
          {showClearButton && (
            <button
              onClick={handleClear}
              className="results-display__clear-button"
            >
              Clear
            </button>
          )}
        </div>
        <div className="results-display__error">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className={classNames('results-display', 'results-display--empty', className)} {...props}>
        <div className="results-display__empty">
          <div className="results-display__empty-icon">📝</div>
          <h3>Results</h3>
          <p>{emptyText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={classNames('results-display', className)} {...props}>
      <div className="results-display__header">
        <h3>📝 Results ({results.length})</h3>
        {showClearButton && (
          <button
            onClick={handleClear}
            className="results-display__clear-button"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="results-display__content">
        <div className="results-display__list">
          {displayedResults.map((result, index) => (
            <div
              key={`${result.transcript}-${index}`}
              className={classNames('results-display__item', {
                'results-display__item--final': result.isFinal,
                'results-display__item--interim': !result.isFinal
              })}
            >
              <div className="results-display__item-content">
                <div className="results-display__text">
                  {result.transcript}
                </div>
                
                <div className="results-display__meta">
                  {showStatus && (
                    <div 
                      className="results-display__status"
                      style={{ color: getStatusColor(result.isFinal) }}
                    >
                      <span className="results-display__status-icon">
                        {getStatusIcon(result.isFinal)}
                      </span>
                      <span className="results-display__status-text">
                        {getStatusText(result.isFinal)}
                      </span>
                    </div>
                  )}
                  
                  {showConfidence && (
                    <div className="results-display__confidence">
                      Confidence: {formatConfidence(result.confidence)}
                    </div>
                  )}
                  
                  <div className="results-display__index">
                    #{results.length - displayedResults.length + index + 1}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {results.length > maxResults && (
          <div className="results-display__overflow">
            <p>Showing last {maxResults} results of {results.length} total</p>
          </div>
        )}
      </div>

    </div>
  );
}; 