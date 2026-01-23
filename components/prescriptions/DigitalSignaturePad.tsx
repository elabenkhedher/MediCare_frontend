import React, { useState, useRef } from 'react';
import { X, RotateCcw, Download } from 'lucide-react';

interface DigitalSignaturePadProps {
    onSave: (signatureData: string) => void;
    onClose: () => void;
    doctorName: string;
}

export const DigitalSignaturePad: React.FC<DigitalSignaturePadProps> = ({ 
    onSave, 
    onClose, 
    doctorName 
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [signature, setSignature] = useState<string | null>(null);

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        let x, y;

        if ('touches' in e) {
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = e.clientX - rect.left;
            y = e.clientY - rect.top;
        }

        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        let x, y;

        if ('touches' in e) {
            e.preventDefault();
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = e.clientX - rect.left;
            y = e.clientY - rect.top;
        }

        ctx.lineTo(x, y);
        ctx.strokeStyle = '#2c5282';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const canvas = canvasRef.current;
        if (canvas) {
            setSignature(canvas.toDataURL());
        }
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                setSignature(null);
            }
        }
    };

    const saveSignature = () => {
        if (signature) {
            onSave(signature);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-800">
                            Signature numérique
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                        Signez dans la zone ci-dessous pour authentifier l'ordonnance
                    </p>
                </div>

                {/* Doctor Info */}
                <div className="p-6 bg-blue-50">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-blue-600 font-bold">Dr</span>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-800">{doctorName}</h3>
                            <p className="text-sm text-gray-600">Médecin prescripteur</p>
                        </div>
                    </div>
                </div>

                {/* Signature Canvas */}
                <div className="p-6">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Zone de signature
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                            <canvas
                                ref={canvasRef}
                                width={500}
                                height={200}
                                className="w-full h-48 touch-none"
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={stopDrawing}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Utilisez votre souris ou votre doigt pour signer
                        </p>
                    </div>

                    {/* Preview */}
                    {signature && (
                        <div className="mt-4 p-4 border border-gray-200 rounded-lg">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Aperçu</h4>
                            <img
                                src={signature}
                                alt="Signature preview"
                                className="w-32 h-16 object-contain mx-auto"
                            />
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="p-6 border-t border-gray-200 flex justify-between">
                    <button
                        onClick={clearSignature}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center space-x-2"
                    >
                        <RotateCcw size={16} />
                        <span>Effacer</span>
                    </button>

                    <div className="flex space-x-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            Annuler
                        </button>
                        <button
                            onClick={saveSignature}
                            disabled={!signature}
                            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors flex items-center space-x-2 ${
                                signature
                                    ? 'bg-blue-600 hover:bg-blue-700'
                                    : 'bg-gray-400 cursor-not-allowed'
                            }`}
                        >
                            <Download size={16} />
                            <span>Enregistrer la signature</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};