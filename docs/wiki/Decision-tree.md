The first question is the main data type: numeric, categoric, numeric + categoric, maps, time series or network. Two or three follow-up questions narrow it down (how many variables, ordered or not, part-of-whole, distribution vs comparison). Each leaf lists the possible charts with an icon, a figure drawn from real data, the SQL that would feed it and the AppKit (React + TypeScript) snippet.

AppKit charts take a `queryKey` (a file name in `config/queries/`) and props such as `xKey` and `yKey`; snippets were not run in a real app, so confirm props with `npx @databricks/appkit docs`.
