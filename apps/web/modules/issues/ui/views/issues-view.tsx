import { IssuesTable } from "../components/issues-table";

export const IssuesView = () => {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <div className="mx-auto w-full max-w-screen-lg">
        <div className="space-y-2 px-8 pt-8 pb-4">
          <h1 className="text-2xl md:text-4xl">Issues</h1>
          <p className="text-muted-foreground">
            View and manage issues reported from conversations.
          </p>
        </div>
        <div className="mt-8">
          <IssuesTable />
        </div>
      </div>
    </div>
  );
};
