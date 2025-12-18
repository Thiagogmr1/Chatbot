import { Box, Button, Typography } from "@mui/material";
import { useIsMobile } from "../hooks/useIsMobile";

interface PaginationProps {
  page: number;
  rowsPerPage: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  rowsPerPage,
  totalItems,
  totalPages,
  onPageChange,
}: PaginationProps) {
  
const isMobile = useIsMobile();
  
const maxVisible = 3;

let start = Math.max(0, page - 1);
let end = Math.min(totalPages, start + maxVisible);

if (end - start < maxVisible) {
    start = Math.max(0, end - maxVisible);
}

return (
    <Box display="flex" justifyContent="center" alignItems="center" gap={2} mt={2} mb={2} flexDirection={isMobile ? "column" : "row"}>
      <Typography variant="body2">
        {totalItems === 0
          ? "0 resultados"
          : `${page * rowsPerPage + 1}-
            ${Math.min((page + 1) * rowsPerPage, totalItems)}
            de ${totalItems}`}
      </Typography>

      <Box display="flex" gap={1} alignItems="center">
        
        {/* Início */}
        {!isMobile && (
            <Button
            variant="outlined"
            size="small"
            onClick={() => onPageChange(0)}
            disabled={page === 0}
            sx={{ minWidth: isMobile ? 64 : 32, borderColor: "#102753", color: "#102753" }}
            >
            «
            </Button>
        )}

        {/* Voltar */}
        <Button
          variant="outlined"
          size="small"
          onClick={() => onPageChange(Math.max(page - 1, 0))}
          disabled={page === 0}
          sx={{ minWidth: isMobile ? 64 : 32, borderColor: "#102753", color: "#102753" }}
        >
          ‹
        </Button>

        {/* Páginas */}
        {Array.from({ length: end - start }).map((_, index) => {
          const currentPage = start + index;

          return (
            <Button
              key={currentPage}
              variant={currentPage === page ? "contained" : "outlined"}
              size="small"
              onClick={() => onPageChange(currentPage)}
              sx={{
                minWidth: 32,
                padding: "4px 8px",
                backgroundColor:
                  currentPage === page ? "#102753" : "transparent",
                color: currentPage === page ? "white" : "#102753",
                borderColor: "#102753",
                "&:hover": {
                  backgroundColor:
                    currentPage === page ? "#102753" : "#e5e7eb",
                },
              }}
            >
              {currentPage + 1}
            </Button>
          );
        })}

        {/* Avançar */}
        <Button
          variant="outlined"
          size="small"
          onClick={() => onPageChange(Math.min(page + 1, totalPages - 1))}
          disabled={page >= totalPages - 1}
          sx={{ minWidth: isMobile ? 64 : 32, borderColor: "#102753", color: "#102753" }}
        >
          ›
        </Button>

        {/* Fim */}
        {!isMobile && (
            <Button
            variant="outlined"
            size="small"
            onClick={() => onPageChange(totalPages - 1)}
            disabled={page >= totalPages - 1}
            sx={{ minWidth: isMobile ? 64 : 32, borderColor: "#102753", color: "#102753" }}
            >
            »
            </Button>
        )}
        
      </Box>
    </Box>
  );
}
