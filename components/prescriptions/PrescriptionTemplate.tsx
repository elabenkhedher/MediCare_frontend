import React from "react"
import { Prescription, User } from "@/types"
import { FileText, MapPin, Phone, Mail, Globe, Pill, Calendar, User as UserIcon } from "lucide-react"
import { CabinetSettings } from "@/hooks/useCabinetSettings"

interface PrescriptionTemplateProps {
    prescription: Prescription
    doctor: User | null
    patientName: string
    cabinet?: CabinetSettings
    digitalSignature?: string 
    showWatermark?: boolean
}

export const PrescriptionTemplate = React.forwardRef<HTMLDivElement, PrescriptionTemplateProps>(
    ({ prescription, doctor, patientName, cabinet, digitalSignature, showWatermark = true }, ref) => {
        
        const displayCabinet = cabinet || {
            name: "",
            address: "",
            phone: "",
            email: "",
            logoUrl: ""
        }

        // Formatage de la date
        const formatDate = (dateString: string) => {
            const date = new Date(dateString);
            return date.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        }

        const getPrescriptionType = () => {
            if (prescription.items.some(item => item.controlled_substance)) {
                return "Ordonnance Sécurisée";
            }
            if (prescription.items.some(item => item.renewable)) {
                return "Ordonnance Renouvelable";
            }
            return "Ordonnance Simple";
        }

        return (
            <div
                ref={ref}
                className="prescription-template"
                style={{
                    backgroundColor: "#ffffff",
                    color: "#1a202c",
                    padding: "40px 50px",
                    minHeight: "297mm",
                    fontFamily: "'Segoe UI', 'Roboto', sans-serif",
                    position: "relative",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
                    overflow: "hidden"
                }}
            >
                {showWatermark && (
                    <div style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%) rotate(-45deg)",
                        fontSize: "60px",
                        fontWeight: "bold",
                        color: "rgba(0, 0, 0, 0.03)",
                        whiteSpace: "nowrap",
                        pointerEvents: "none",
                        userSelect: "none"
                    }}>
                        ORDONNANCE MÉDICALE • {displayCabinet.name.toUpperCase()}
                    </div>
                )}

                <div style={{
                    borderBottom: "3px double #2c5282",
                    paddingBottom: "24px",
                    marginBottom: "32px"
                }}>
                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "20px"
                    }}>
                        <div>
                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                marginBottom: "8px"
                            }}>
                                {displayCabinet.logoUrl ? (
                                    <img 
                                        src={displayCabinet.logoUrl} 
                                        alt="Logo" 
                                        style={{ height: "60px", width: "auto" }}
                                    />
                                ) : (
                                    <div style={{
                                        backgroundColor: "#2c5282",
                                        color: "white",
                                        width: "60px",
                                        height: "60px",
                                        borderRadius: "8px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "24px",
                                        fontWeight: "bold"
                                    }}>
                                        CM
                                    </div>
                                )}
                                <div>
                                    <h1 style={{
                                        fontSize: "28px",
                                        fontWeight: "800",
                                        color: "#2c5282",
                                        margin: 0,
                                        letterSpacing: "-0.5px"
                                    }}>
                                        {displayCabinet.name}
                                    </h1>
                                    <p style={{
                                        fontSize: "14px",
                                        color: "#4a5568",
                                        margin: "4px 0 0 0",
                                        fontWeight: "500"
                                    }}>
                                        Cabinet de Médecine Générale
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div style={{
                            backgroundColor: prescription.items.some(item => item.controlled_substance) 
                                ? "#fed7d7" 
                                : prescription.items.some(item => item.renewable)
                                ? "#e6fffa"
                                : "#ebf8ff",
                            color: prescription.items.some(item => item.controlled_substance) 
                                ? "#9b2c2c" 
                                : prescription.items.some(item => item.renewable)
                                ? "#285e61"
                                : "#2c5282",
                            padding: "8px 16px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "bold",
                            border: prescription.items.some(item => item.controlled_substance) 
                                ? "1px solid #fc8181" 
                                : prescription.items.some(item => item.renewable)
                                ? "1px solid #38b2ac"
                                : "1px solid #4299e1"
                        }}>
                            {getPrescriptionType()}
                        </div>
                    </div>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: "16px",
                        fontSize: "13px"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <MapPin size={14} style={{ color: "#4a5568" }} />
                            <span style={{ color: "#4a5568" }}>{displayCabinet.address}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Phone size={14} style={{ color: "#4a5568" }} />
                            <span style={{ color: "#4a5568" }}>{displayCabinet.phone}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Mail size={14} style={{ color: "#4a5568" }} />
                            <span style={{ color: "#4a5568" }}>{displayCabinet.email}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Globe size={14} style={{ color: "#4a5568" }} />
                            <span style={{ color: "#4a5568" }}>www.cabinetmedical.fr</span>
                        </div>
                    </div>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "40px",
                    marginBottom: "40px",
                    backgroundColor: "#f7fafc",
                    padding: "24px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0"
                }}>
                    <div>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            marginBottom: "16px"
                        }}>
                            <div style={{
                                backgroundColor: "#2c5282",
                                color: "white",
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}>
                                <UserIcon size={20} />
                            </div>
                            <h2 style={{
                                fontSize: "18px",
                                fontWeight: "700",
                                color: "#2d3748",
                                margin: 0
                            }}>
                                Patient
                            </h2>
                        </div>
                        <div style={{ paddingLeft: "52px" }}>
                            <p style={{
                                fontSize: "20px",
                                fontWeight: "700",
                                color: "#1a202c",
                                margin: "0 0 8px 0"
                            }}>
                                {patientName}
                            </p>
                            {prescription.patient_age && (
                                <p style={{
                                    fontSize: "14px",
                                    color: "#4a5568",
                                    margin: "0 0 4px 0"
                                }}>
                                    Âge : {prescription.patient_age} ans
                                </p>
                            )}
                            {prescription.patient_weight && (
                                <p style={{
                                    fontSize: "14px",
                                    color: "#4a5568",
                                    margin: "0"
                                }}>
                                    Poids : {prescription.patient_weight} kg
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            marginBottom: "16px"
                        }}>
                            <div style={{
                                backgroundColor: "#38a169",
                                color: "white",
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}>
                                <FileText size={20} />
                            </div>
                            <h2 style={{
                                fontSize: "18px",
                                fontWeight: "700",
                                color: "#2d3748",
                                margin: 0
                            }}>
                                Ordonnance
                            </h2>
                        </div>
                        <div style={{ paddingLeft: "52px" }}>
                            <div style={{ marginBottom: "12px" }}>
                                <p style={{
                                    fontSize: "12px",
                                    color: "#718096",
                                    fontWeight: "600",
                                    margin: "0 0 4px 0",
                                    textTransform: "uppercase"
                                }}>
                                    Médecin prescripteur
                                </p>
                                <p style={{
                                    fontSize: "16px",
                                    fontWeight: "700",
                                    color: "#2c5282",
                                    margin: 0
                                }}>
                                    Dr. {doctor?.first_name} {doctor?.last_name || ""}
                                </p>
                                <p style={{
                                    fontSize: "14px",
                                    color: "#4a5568",
                                    margin: "4px 0 0 0"
                                }}>
                                    {doctor?.specialty_name || "Médecin Généraliste"}
                                </p>
                            </div>
                            <div>
                                <p style={{
                                    fontSize: "12px",
                                    color: "#718096",
                                    fontWeight: "600",
                                    margin: "0 0 4px 0",
                                    textTransform: "uppercase"
                                }}>
                                    Date d'émission
                                </p>
                                <p style={{
                                    fontSize: "14px",
                                    color: "#1a202c",
                                    margin: "0 0 8px 0",
                                    fontWeight: "500"
                                }}>
                                    {formatDate(prescription.created_at)}
                                </p>
                                <p style={{
                                    fontSize: "11px",
                                    color: "#718096",
                                    margin: "0",
                                    fontFamily: "monospace"
                                }}>
                                    Réf: ORD-{prescription.id.toString().padStart(8, '0')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>


                <div style={{
                    textAlign: "center",
                    margin: "32px 0",
                    padding: "20px",
                    backgroundColor: "#f0fff4",
                    borderRadius: "8px",
                    border: "1px solid #c6f6d5"
                }}>
                    <p style={{
                        fontSize: "14px",
                        color: "#38a169",
                        fontWeight: "600",
                        margin: "8px 0 0 0",
                        letterSpacing: "2px"
                    }}>
                        Ordonnance Médicale
                    </p>
                </div>

                <div style={{ marginBottom: "40px" }}>
                    <div style={{
                        backgroundColor: "#2c5282",
                        color: "white",
                        padding: "12px 20px",
                        borderRadius: "6px 6px 0 0",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                    }}>
                        <h3 style={{
                            fontSize: "16px",
                            fontWeight: "700",
                            margin: 0,
                            display: "flex",
                            alignItems: "center",
                            gap: "8px"
                        }}>
                            <Pill size={18} />
                            Traitements prescrits
                        </h3>
                        <span style={{
                            fontSize: "12px",
                            backgroundColor: "rgba(255, 255, 255, 0.2)",
                            padding: "4px 12px",
                            borderRadius: "12px"
                        }}>
                            {prescription.items.length} médicament{prescription.items.length > 1 ? 's' : ''}
                        </span>
                    </div>

                    <div style={{
                        border: "1px solid #e2e8f0",
                        borderTop: "none",
                        borderRadius: "0 0 6px 6px",
                        overflow: "hidden"
                    }}>
                        {prescription.items.map((item, index) => (
                            <div 
                                key={index}
                                style={{
                                    padding: "24px",
                                    borderBottom: index < prescription.items.length - 1 ? "1px solid #edf2f7" : "none",
                                    backgroundColor: index % 2 === 0 ? "#f7fafc" : "white",
                                    position: "relative"
                                }}
                            >
                                <div style={{
                                    position: "absolute",
                                    left: "0",
                                    top: "0",
                                    bottom: "0",
                                    width: "4px",
                                    backgroundColor: index % 3 === 0 ? "#4299e1" : index % 3 === 1 ? "#38a169" : "#d69e2e"
                                }} />
                                
                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr auto",
                                    gap: "20px",
                                    alignItems: "flex-start"
                                }}>
                                    <div>
                                        <div style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "12px",
                                            marginBottom: "12px"
                                        }}>
                                            <span style={{
                                                backgroundColor: "#2c5282",
                                                color: "white",
                                                width: "28px",
                                                height: "28px",
                                                borderRadius: "50%",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: "12px",
                                                fontWeight: "bold"
                                            }}>
                                                {index + 1}
                                            </span>
                                            <h4 style={{
                                                fontSize: "18px",
                                                fontWeight: "700",
                                                color: "#1a202c",
                                                margin: 0
                                            }}>
                                                {item.name || item.medication_name}
                                            </h4>
                                        </div>
                                        
                                        {item.instructions && (
                                            <div style={{ paddingLeft: "40px" }}>
                                                <p style={{
                                                    fontSize: "14px",
                                                    color: "#4a5568",
                                                    lineHeight: 1.6,
                                                    margin: "0 0 12px 0"
                                                }}>
                                                    <strong>Posologie : </strong>
                                                    {item.instructions}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "8px",
                                        minWidth: "180px"
                                    }}>
                                        {item.dosage && (
                                            <div style={{
                                                backgroundColor: "#ebf8ff",
                                                padding: "10px 16px",
                                                borderRadius: "6px",
                                                borderLeft: "3px solid #4299e1"
                                            }}>
                                                <p style={{
                                                    fontSize: "11px",
                                                    color: "#2b6cb0",
                                                    fontWeight: "600",
                                                    margin: "0 0 4px 0",
                                                    textTransform: "uppercase"
                                                }}>
                                                    Dosage
                                                </p>
                                                <p style={{
                                                    fontSize: "14px",
                                                    color: "#2d3748",
                                                    fontWeight: "600",
                                                    margin: 0
                                                }}>
                                                    {item.dosage}
                                                </p>
                                            </div>
                                        )}
                                        
                                        {item.duration && (
                                            <div style={{
                                                backgroundColor: "#f0fff4",
                                                padding: "10px 16px",
                                                borderRadius: "6px",
                                                borderLeft: "3px solid #38a169",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px"
                                            }}>
                                                <Calendar size={14} style={{ color: "#38a169" }} />
                                                <div>
                                                    <p style={{
                                                        fontSize: "11px",
                                                        color: "#276749",
                                                        fontWeight: "600",
                                                        margin: "0 0 4px 0",
                                                        textTransform: "uppercase"
                                                    }}>
                                                        Durée
                                                    </p>
                                                    <p style={{
                                                        fontSize: "14px",
                                                        color: "#2d3748",
                                                        fontWeight: "600",
                                                        margin: 0
                                                    }}>
                                                        {item.duration}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {(item.quantity || item.notes) && (
                                    <div style={{
                                        marginTop: "16px",
                                        paddingLeft: "40px",
                                        display: "flex",
                                        gap: "24px",
                                        fontSize: "13px",
                                        color: "#718096"
                                    }}>
                                        {item.quantity && (
                                            <span>
                                                <strong>Quantité : </strong>
                                                {item.quantity}
                                            </span>
                                        )}
                                        {item.notes && (
                                            <span>
                                                <strong>Notes : </strong>
                                                {item.notes}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {prescription.notes && (
                    <div style={{
                        backgroundColor: "#fffaf0",
                        border: "1px solid #feebc8",
                        borderRadius: "8px",
                        padding: "24px",
                        marginBottom: "40px",
                        position: "relative"
                    }}>
                        <div style={{
                            position: "absolute",
                            top: "-10px",
                            left: "24px",
                            backgroundColor: "#d69e2e",
                            color: "white",
                            padding: "4px 16px",
                            borderRadius: "12px",
                            fontSize: "12px",
                            fontWeight: "bold"
                        }}>
                            Observations
                        </div>
                        <p style={{
                            fontSize: "14px",
                            color: "#744210",
                            lineHeight: 1.7,
                            margin: "12px 0 0 0"
                        }}>
                            {prescription.notes}
                        </p>
                    </div>
                )}

                <div style={{
                    marginTop: "60px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    paddingTop: "40px",
                    borderTop: "2px dashed #cbd5e0",
                    position: "relative"
                }}>
                    <div style={{
                        maxWidth: "300px",
                        fontSize: "11px",
                        color: "#718096",
                        lineHeight: 1.5
                    }}>
                        <p style={{ margin: "0 0 8px 0" }}>
                            <strong>Validité :</strong> Cette ordonnance est valable pour la durée indiquée.
                        </p>
                        <p style={{ margin: "0 0 8px 0" }}>
                            <strong>Renouvellement :</strong> Sous réserve de l'appréciation du pharmacien.
                        </p>
                        <p style={{ margin: 0 }}>
                            <strong>Important :</strong> En cas d'effets secondaires, consultez immédiatement votre médecin.
                        </p>
                    </div>

                    <div style={{
                        textAlign: "center",
                        minWidth: "250px"
                    }}>
                        {digitalSignature ? (
                            <div>
                                <img 
                                    src={digitalSignature} 
                                    alt="Signature numérique"
                                    style={{
                                        height: "60px",
                                        marginBottom: "8px",
                                        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
                                    }}
                                />
                                <div style={{
                                    width: "100%",
                                    height: "1px",
                                    backgroundColor: "#4a5568",
                                    margin: "8px auto",
                                    opacity: 0.3
                                }} />
                            </div>
                        ) : (
                            <div style={{
                                height: "60px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "8px",
                                borderBottom: "1px solid #cbd5e0",
                                position: "relative"
                            }}>
                                <span style={{
                                    color: "#cbd5e0",
                                    fontSize: "14px",
                                    fontStyle: "italic"
                                }}>
                                    [Signature numérique]
                                </span>
                            </div>
                        )}
                        
                        <p style={{
                            fontSize: "14px",
                            fontWeight: "700",
                            color: "#2c5282",
                            margin: "8px 0 4px 0"
                        }}>
                            Dr. {doctor?.first_name || ""} {doctor?.last_name || ""}
                        </p>
                        <p style={{
                            fontSize: "12px",
                            color: "#718096",
                            margin: "0 0 4px 0"
                        }}>
                            {doctor?.specialty_name || "Médecin Généraliste"}
                        </p>
                        <p style={{
                            fontSize: "10px",
                            color: "#a0aec0",
                            margin: "0",
                            fontStyle: "italic"
                        }}>
                            Signé électroniquement le {formatDate(prescription.created_at)}
                        </p>
                        
                        {/* Timestamp digital */}
                        <div style={{
                            marginTop: "12px",
                            padding: "8px 12px",
                            backgroundColor: "#f7fafc",
                            borderRadius: "4px",
                            border: "1px solid #e2e8f0"
                        }}>
                            <p style={{
                                fontSize: "9px",
                                color: "#718096",
                                margin: "0",
                                fontFamily: "monospace"
                            }}>
                                ID: {prescription.id} • 
                                Hash: {btoa(prescription.id + prescription.created_at).substring(0, 16)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Pied de page */}
                <div style={{
                    marginTop: "40px",
                    paddingTop: "20px",
                    borderTop: "1px solid #e2e8f0",
                    textAlign: "center",
                    fontSize: "10px",
                    color: "#a0aec0"
                }}>
                    <p style={{ margin: "0 0 4px 0" }}>
                        Document généré automatiquement - Version {new Date().getFullYear()}.{String(new Date().getMonth() + 1).padStart(2, '0')}
                    </p>
                    <p style={{ margin: 0 }}>
                        Ce document a une valeur légale et doit être conservé jusqu'à la fin du traitement.
                    </p>
                </div>
            </div>
        )
    }
)

PrescriptionTemplate.displayName = "PrescriptionTemplate"