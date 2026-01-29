/**
 * FileUpload.tsx
 * Import FIT/TCX files from Garmin Connect exports
 */

import React, { useState, useRef, useCallback } from 'react';
import { Upload, FileCheck, AlertCircle, Clock, Activity, Heart, Footprints, X } from 'lucide-react';
import { garminFileService, ParsedWorkout } from '../services/GarminFileService';

interface FileUploadProps {
  onWorkoutLoaded: (workout: ParsedWorkout) => void;
  onClose?: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onWorkoutLoaded, onClose }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedWorkout, setParsedWorkout] = useState<ParsedWorkout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setParsedWorkout(null);

    try {
      const workout = await garminFileService.parseFile(file);
      setParsedWorkout(workout);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleConfirm = () => {
    if (parsedWorkout) {
      onWorkoutLoaded(parsedWorkout);
    }
  };

  const formatDuration = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(2)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  return (
    <div className="bg-stride-darker/95 rounded-2xl border border-stride-accent/30 p-6 backdrop-blur-sm max-w-lg w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-wider flex items-center gap-2">
            <Upload className="w-5 h-5 text-stride-accent" />
            IMPORT GARMIN DATA
          </h2>
          <p className="text-stride-accent-dim text-sm font-mono mt-1">
            Upload FIT or TCX files from Garmin Connect
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-stride-accent/10 text-stride-accent-dim hover:text-stride-accent transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Drop Zone */}
      {!parsedWorkout && (
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer
            ${isDragging
              ? 'border-stride-accent bg-stride-accent/10'
              : 'border-stride-accent/30 hover:border-stride-accent/50'
            }
            ${isLoading ? 'pointer-events-none opacity-50' : ''}
          `}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".fit,.tcx"
            onChange={handleFileSelect}
            className="hidden"
          />

          {isLoading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-stride-accent/30 border-t-stride-accent rounded-full animate-spin" />
              <p className="text-stride-accent font-mono">Parsing workout data...</p>
            </div>
          ) : (
            <>
              <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-stride-accent' : 'text-stride-accent-dim'}`} />
              <p className="text-white font-mono mb-2">
                Drop your FIT or TCX file here
              </p>
              <p className="text-stride-accent-dim text-sm font-mono">
                or click to browse
              </p>
            </>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 rounded-xl bg-stride-pulse/10 border border-stride-pulse/30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-stride-pulse flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-stride-pulse font-mono font-bold">Import Failed</p>
            <p className="text-stride-pulse/80 text-sm font-mono mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Parsed Workout Preview */}
      {parsedWorkout && (
        <div className="space-y-4">
          {/* Success Header */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stride-energy/10 border border-stride-energy/30">
            <FileCheck className="w-6 h-6 text-stride-energy" />
            <div>
              <p className="text-stride-energy font-mono font-bold">File Parsed Successfully</p>
              <p className="text-stride-energy/80 text-sm font-mono">{parsedWorkout.fileName}</p>
            </div>
          </div>

          {/* Workout Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
              <div className="flex items-center gap-2 text-stride-accent-dim text-xs font-mono mb-1">
                <Clock className="w-3 h-3" />
                Duration
              </div>
              <p className="text-white font-display font-bold text-lg">
                {formatDuration(parsedWorkout.totalDuration)}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
              <div className="flex items-center gap-2 text-stride-accent-dim text-xs font-mono mb-1">
                <Activity className="w-3 h-3" />
                Distance
              </div>
              <p className="text-white font-display font-bold text-lg">
                {formatDistance(parsedWorkout.totalDistance)}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
              <div className="flex items-center gap-2 text-stride-accent-dim text-xs font-mono mb-1">
                <Footprints className="w-3 h-3" />
                Avg Cadence
              </div>
              <p className="text-stride-accent font-display font-bold text-lg">
                {parsedWorkout.avgCadence} <span className="text-sm font-mono">SPM</span>
              </p>
            </div>

            <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
              <div className="flex items-center gap-2 text-stride-accent-dim text-xs font-mono mb-1">
                <Heart className="w-3 h-3" />
                Avg HR
              </div>
              <p className="text-stride-pulse font-display font-bold text-lg">
                {parsedWorkout.avgHeartRate} <span className="text-sm font-mono">BPM</span>
              </p>
            </div>
          </div>

          {/* Data Points Info */}
          <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
            <p className="text-stride-accent-dim text-xs font-mono">
              {parsedWorkout.dataPoints.length} data points ready for playback
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => {
                setParsedWorkout(null);
                setError(null);
              }}
              className="flex-1 py-3 px-4 rounded-xl border border-stride-accent/30 text-stride-accent font-display font-bold
                         hover:bg-stride-accent/10 transition-colors"
            >
              CHOOSE DIFFERENT FILE
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-stride-accent to-stride-energy
                         text-stride-dark font-display font-bold hover:shadow-lg hover:shadow-stride-accent/30 transition-all"
            >
              USE THIS WORKOUT
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 pt-4 border-t border-stride-accent/20">
        <p className="text-stride-accent-dim text-xs font-mono mb-2">How to export from Garmin Connect:</p>
        <ol className="text-stride-accent-dim/70 text-xs font-mono space-y-1 list-decimal list-inside">
          <li>Go to connect.garmin.com and log in</li>
          <li>Navigate to Activities → select a run</li>
          <li>Click the gear icon → Export Original</li>
          <li>Choose .FIT or .TCX format</li>
        </ol>
      </div>
    </div>
  );
};

export default FileUpload;
