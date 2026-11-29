import { requireSupabase } from "@/lib/supabase";

const TABLES = {
  Case: "cases",
  CaseProceduralTimeline: "case_procedural_timelines",
  CaseStatusUpdate: "case_status_updates",
  ClientActivityLog: "client_activity_logs",
  ClientPortalAccess: "client_portal_access",
  CourtNotification: "court_notifications",
  Deadline: "deadlines",
  DemoRequest: "demo_requests",
  Document: "documents",
  Note: "notes",
  Notification: "notifications",
  ParsedCourtData: "parsed_court_data",
  PortalMessage: "portal_messages",
  ProceduralTemplate: "procedural_templates",
  Task: "tasks",
  TimelineEvent: "timeline_events",
};

const OWNER_SCOPED_TABLES = new Set(
  Object.entries(TABLES)
    .filter(([entity]) => entity !== "DemoRequest")
    .map(([, table]) => table)
);

const EDGE_FUNCTIONS = {
  applyParsedCourtData: "apply-parsed-court-data",
  generateDemoMessage: "generate-demo-message",
  getClientPortalData: "get-client-portal-data",
  initializeCaseProcedure: "initialize-case-procedure",
  logPortalActivity: "log-portal-activity",
  parseCourtDocument: "parse-court-document",
  processCourtNotification: "process-court-notification",
  resetDemoData: "reset-demo-data",
  sendClientInvitation: "send-client-invitation",
  sendPortalMessage: "send-portal-message",
  updateClientStatus: "update-client-status",
};

function normalizeData(value) {
  if (Array.isArray(value)) return value.map(normalizeData);
  if (!value || typeof value !== "object") return value;
  const normalized = Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, normalizeData(item)])
  );
  if (normalized.created_at && !normalized.created_date) normalized.created_date = normalized.created_at;
  if (normalized.updated_at && !normalized.updated_date) normalized.updated_date = normalized.updated_at;
  return normalized;
}

function resolveSort(sort) {
  if (!sort || typeof sort !== "string") return null;
  const descending = sort.startsWith("-");
  const requestedField = descending ? sort.slice(1) : sort;
  const field = {
    created_date: "created_at",
    updated_date: "updated_at",
  }[requestedField] || requestedField;
  return { field, ascending: !descending };
}

function applyFilters(query, filters = {}) {
  for (const [field, value] of Object.entries(filters || {})) {
    if (value === undefined) continue;
    if (value === null) {
      query = query.is(field, null);
    } else if (Array.isArray(value)) {
      query = query.in(field, value);
    } else if (value && typeof value === "object") {
      if ("neq" in value) query = query.neq(field, value.neq);
      else if ("gt" in value) query = query.gt(field, value.gt);
      else if ("gte" in value) query = query.gte(field, value.gte);
      else if ("lt" in value) query = query.lt(field, value.lt);
      else if ("lte" in value) query = query.lte(field, value.lte);
      else if ("in" in value && Array.isArray(value.in)) query = query.in(field, value.in);
    } else {
      query = query.eq(field, value);
    }
  }
  return query;
}

async function currentUserId(client) {
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user?.id) {
    throw new Error("A valid Supabase session is required for this operation.");
  }
  return data.user.id;
}

function entityApi(entityName) {
  const table = TABLES[entityName];
  if (!table) throw new Error(`Unsupported data entity: ${entityName}`);

  const list = async (sort, limit) => {
    const client = requireSupabase();
    let query = client.from(table).select("*");
    const order = resolveSort(sort);
    if (order) query = query.order(order.field, { ascending: order.ascending });
    query = query.limit(Number.isInteger(limit) && limit > 0 ? limit : 1000);
    const { data, error } = await query;
    if (error) throw error;
    return normalizeData(data || []);
  };

  const filter = async (filters = {}, sort, limit) => {
    const client = requireSupabase();
    let query = applyFilters(client.from(table).select("*"), filters);
    const order = resolveSort(sort);
    if (order) query = query.order(order.field, { ascending: order.ascending });
    query = query.limit(Number.isInteger(limit) && limit > 0 ? limit : 1000);
    const { data, error } = await query;
    if (error) throw error;
    return normalizeData(data || []);
  };

  const create = async (payload = {}) => {
    const client = requireSupabase();
    const row = { ...payload };
    if (OWNER_SCOPED_TABLES.has(table) && !row.owner_id) {
      row.owner_id = await currentUserId(client);
    }
    if (table === "demo_requests") {
      const { error } = await client.from(table).insert(row);
      if (error) throw error;
      return row;
    }
    const { data, error } = await client.from(table).insert(row).select("*").single();
    if (error) throw error;
    return normalizeData(data);
  };

  const update = async (id, payload = {}) => {
    const { data, error } = await requireSupabase()
      .from(table)
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error(`No accessible ${entityName} record was updated.`);
    return normalizeData(data);
  };

  const remove = async (id) => {
    const { data, error } = await requireSupabase()
      .from(table)
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    return data;
  };

  return { list, filter, create, update, delete: remove };
}

const entities = new Proxy(
  {},
  {
    get(_target, entityName) {
      if (typeof entityName !== "string") return undefined;
      return entityApi(entityName);
    },
  }
);

export const supabaseApi = {
  entities,
  functions: {
    async invoke(functionName, body = {}) {
      const slug = EDGE_FUNCTIONS[functionName] || functionName;
      const { data, error } = await requireSupabase().functions.invoke(slug, { body });
      if (error) throw error;
      return { data: normalizeData(data), error: null };
    },
  },
};
