import { Button, makeStyles, Text, tokens } from "@fluentui/react-components";
import type { PluginAPI } from "@molcrafts/molvis-plugin";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: tokens.spacingVerticalS },
});

function AboutSection({ api }: { api: PluginAPI }) {
  const styles = useStyles();
  return (
    <div className={styles.root}>
      <Text>{{pluginName}} ({{pluginId}} @ {{version}})</Text>
      <Button appearance="secondary" size="small" onClick={() => api.log.info("ping from settings")}>
        Ping log
      </Button>
    </div>
  );
}

export function registerAboutSettings(api: PluginAPI): void {
  api.settings.registerSection({
    id: "about",
    title: "{{pluginName}}",
    render: () => <AboutSection api={api} />,
  });
}
