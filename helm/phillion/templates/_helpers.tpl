{{- define "phillion.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "phillion.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s" (include "phillion.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}

{{- define "phillion.labels" -}}
app.kubernetes.io/name: {{ include "phillion.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version | replace "+" "_" }}
{{- end }}

{{- define "phillion.selectorLabels" -}}
app.kubernetes.io/name: {{ include "phillion.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}
