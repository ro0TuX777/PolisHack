import React, { useState } from "react";
import { useAuth } from "react-oidc-context";
import * as globals from "./globals";

const getCurrentTimestamp = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}-${hours}${minutes}`;
};

const getDownloadFilename = (file, conversation) => {
  return `${getCurrentTimestamp()}-${conversation.conversation_id}-${file}.csv`;
};

const RawDataExport = ({ conversation, report_id }) => {
  const auth = useAuth();
  const [downloadError, setDownloadError] = useState(null);
  const downloadExport = async (event) => {
    event.preventDefault();
    const link = event.currentTarget;
    const url = link.href;
    const filename = link.download;
    setDownloadError(null);
    try {
      if (!auth.user?.access_token) {
        throw new Error("Sign in through the administrator console, then return to this report to export data.");
      }
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${auth.user.access_token}` },
      });
      if (!response.ok) {
        throw new Error(response.status === 403
          ? "Only consultation administrators and moderators can export these records."
          : "The export could not be downloaded. Please try again.");
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      setDownloadError(error.message);
    }
  };
  const doShowDataLicenseTerms = Boolean(conversation.is_data_open) && ["pol.is", "preprod.pol.is", "localhost"].includes(
    window.location.hostname
  );

  return (
    <div
      style={{
        background: "#f1f1f1",
        padding: 10,
        borderRadius: 3,
        width: 960,
        maxWidth: "100%",
      }}
    >
      <p style={{ wordBreak: "break-all", fontFamily: "monospace", fontSize: globals.fontSizes.medium }}>
        <strong>Raw Data Export (Restricted)</strong>
      </p>
      {downloadError && <p role="alert">{downloadError} <a href="/home">Administrator sign-in</a></p>}
      <p style={{ wordBreak: "break-all", fontFamily: "monospace", fontStyle: "italic" }}>
        {`These exports contain pseudonymous participant records and are restricted to consultation administrators and moderators. Participants are identified by a system-generated integer; this does not establish voter eligibility or prevent duplicate participation. For a full description of files and columns, please see: `}
        <a href="https://compdemocracy.org/export/"> https://compdemocracy.org/export/ </a>
        {` and, for the vote sign of each file: `}
        <a href="https://github.com/compdemocracy/polis/blob/edge/docs/export-format.md">
          {" "}
          docs/export-format.md{" "}
        </a>
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`----------Summary: `}
        <a
          onClick={downloadExport}
          download={getDownloadFilename("summary", conversation)}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/summary.csv`}
          type="text/csv"
        >
          {getDownloadFilename("summary", conversation)}
        </a>
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`---------Comments: `}
        <a
          onClick={downloadExport}
          download={getDownloadFilename("comments", conversation)}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/comments.csv`}
          type="text/csv"
        >
          {getDownloadFilename("comments", conversation)}
        </a>
        {` (may take up to several minutes)`}
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`----Votes history: `}
        <a
          onClick={downloadExport}
          download={getDownloadFilename("votes", conversation)}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/votes.csv`}
          type="text/csv"
        >
          {getDownloadFilename("votes", conversation)}
        </a>
        {` (as event log)`}
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`-----Votes matrix: `}
        <a
          onClick={downloadExport}
          download={getDownloadFilename("participant-votes", conversation)}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/participant-votes.csv`}
          type="text/csv"
        >
          {getDownloadFilename("participant-votes", conversation)}
        </a>
        {` (as comments x participants matrix)`}
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`Importance matrix: `}
        <a
          onClick={downloadExport}
          download={getDownloadFilename("participant-importance", conversation)}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/participant-importance.csv`}
          type="text/csv"
        >
          {getDownloadFilename("participant-importance", conversation)}
        </a>
        {` (as comments x participants matrix)`}
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`------Format (sign): `}
        <a
          onClick={downloadExport}
          download={`${conversation.conversation_id}-format.json`}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/format.json`}
          type="application/json"
        >
          {`${conversation.conversation_id}-format.json`}
        </a>
        {` (the agree / disagree / pass values every file uses; also the vote-convention row of summary.csv)`}
      </p>
      <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
        {`---Comment groups: `}
        <a
          onClick={downloadExport}
          download={getDownloadFilename("comment-groups", conversation)}
          href={`//${window.location.host}/api/v3/reportExport/${report_id}/comment-groups.csv`}
          type="text/csv"
        >
          {getDownloadFilename("comment-groups", conversation)}
        </a>
      </p>

      <div style={{ marginTop: "3em" }}>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          <strong>CSV API endpoints require administrator authentication</strong>
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/summary.csv`}
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/comments.csv`}
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/votes.csv`}
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/participant-votes.csv`}
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/participant-importance.csv`}
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/comment-groups.csv`}
        </p>
        <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
          {`$ curl -H "Authorization: Bearer <administrator-access-token>" ${window.location.protocol}//${window.location.host}/api/v3/reportExport/${report_id}/format.json`}
        </p>
      </div>

      {doShowDataLicenseTerms && (
        <div style={{ marginTop: "3em" }}>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
            <strong>Attribution of Polis Data</strong>
          </p>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
            All Polis data is licensed under a Creative Commons Attribution 4.0 International
            license: https://creativecommons.org/licenses/by/4.0/
          </p>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>--------------- BEGIN STATEMENT ---------------</p>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
            {`Data was gathered using the Polis software (see: compdemocracy.org/polis and github.com/compdemocracy/polis) and is sub-licensed
          under CC BY 4.0 with Attribution to The Computational Democracy Project. The data and more
          information about how the data was collected can be found at the following link: ${window.location.href}`}
          </p>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>--------------- END STATEMENT---------------</p>
          <p style={{ wordBreak: "break-all", fontFamily: "monospace" }}>
            For further information on best practices for Attribution of CC 4.0 licensed content
            Please see:
            https://wiki.creativecommons.org/wiki/Best_practices_for_attribution#Title.2C_Author.2C_Source.2C_License
          </p>
        </div>
      )}
    </div>
  );
};

export default RawDataExport;
